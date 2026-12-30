import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export async function loadStudio(progress) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let complete = 0;
  const done = (asset) => {
    progress(0.25 + ++complete / 4);
    return asset;
  };
  const [vehicle, radio, light] = await Promise.all([
    loader.loadAsync('./studio/racer.glb').then(done),
    loader.loadAsync('./studio/radio.glb').then(done),
    new HDRLoader().loadAsync('./studio/light.hdr').then(done),
  ]);
  light.mapping = T.EquirectangularReflectionMapping;
  const car = vehicle.scene;
  const parts = {
    Body: [0, 1.32, 0],
    FrontWing: [0, 0.12, 0.69],
    RearWing: [0, 0.36, -0.49],
    Battery: [0, 0.76, 0],
    Motor: [0, 0.62, -0.26],
    ESC: [-0.49, 0.48, 0],
    Receiver: [0.51, 0.48, 0],
    Wiring: [0, 0.45, 0],
  };
  for (const axle of ['F', 'R'])
    for (const side of ['L', 'R']) {
      const sign = side === 'L' ? -1 : 1;
      parts['Wheel_' + axle + side] = [sign * 0.76, 0.02, 0];
      parts['Suspension_' + axle + side] = [sign * 0.28, 0.14, 0];
    }
  const groups = Object.entries(parts).map(([name, vector]) => {
    const node = car.getObjectByName(name);
    if (!node || !car.getObjectByName('Chassis')) throw Error('Incomplete assembly');
    return { node, vector: new T.Vector3(...vector), start: node.position.clone() };
  });
  return {
    mount(canvas) {
      const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(30, 1, 0.1, 50);
      scene.environment = light;
      scene.environmentIntensity = 0.75;
      const rim = new T.DirectionalLight(0xffad78, 3);
      rim.position.set(-3, 3, -4);
      const key = new T.DirectionalLight(0xe4efff, 2.5);
      key.position.set(3, 6, 3);
      scene.add(car, radio.scene, rim, key, new T.HemisphereLight(0xe3edff, 0x898481, 1.5));
      // The LCD sits just above the radio's recessed glass, in model coordinates.
      const lcd = document.createElement('canvas');
      lcd.width = 512;
      lcd.height = 192;
      const context = lcd.getContext('2d');
      const texture = new T.CanvasTexture(lcd);
      texture.colorSpace = T.SRGBColorSpace;
      const screenGeometry = new T.BufferGeometry();
      screenGeometry.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [-0.383, -0.68, 0.283, 0.383, -0.68, 0.283, 0.383, -0.392, 0.283, -0.383, -0.392, 0.283],
          3,
        ),
      );
      screenGeometry.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
      screenGeometry.setIndex([0, 1, 2, 0, 2, 3]);
      const screen = new T.Mesh(
        screenGeometry,
        new T.MeshBasicMaterial({ map: texture, toneMapped: false }),
      );
      radio.scene.add(screen);
      let status;
      function display(bound) {
        if (bound === status) return;
        status = bound;
        context.fillStyle = '#101c20';
        context.fillRect(0, 0, 512, 192);
        context.textAlign = 'center';
        context.fillStyle = '#9badbc';
        context.font = 'bold 30px monospace';
        context.fillText('NEXUS   /   2.4 GHz', 256, 56);
        context.fillStyle = bound ? '#86ffc6' : '#ff9b4a';
        context.font = 'bold 64px monospace';
        context.fillText(bound ? 'BOUND' : 'BINDING', 256, 140);
        texture.needsUpdate = true;
      }
      const smooth = (p, a, b) => T.MathUtils.smoothstep(p, a, b);
      let width, height;
      return {
        draw(p) {
          const w = canvas.clientWidth,
            h = canvas.clientHeight;
          if (!w || !h) return;
          if (w !== width || h !== height) {
            width = w;
            height = h;
            renderer.setPixelRatio(Math.min(devicePixelRatio, w < 768 ? 1.35 : 1.6, 2200 / w));
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
          }
          const phone = w / h < 0.93,
            radioShot = p >= 0.755;
          car.visible = !radioShot;
          radio.scene.visible = radioShot;
          const expand = smooth(p, 0.19, 0.39);
          const detail = smooth(p, 0.424, 0.505) * (1 - smooth(p, 0.56, 0.636));
          const hero = 1 - smooth(p, 0.09, 0.2);
          groups.forEach(({ node, vector, start }) => {
            const finish = node.name === 'Body' ? 0.72 : node.name.startsWith('Wheel') ? 0.65 : 0.59;
            node.position
              .copy(start)
              .addScaledVector(vector, expand * (1 - smooth(p, finish - 0.17, finish)));
          });
          if (radioShot) display(p >= 0.927);
          const zoom = radioShot
            ? phone
              ? 3.35
              : 2.96
            : 5.35 + expand * (1 - smooth(p, 0.53, 0.72)) * 1.54 - detail * 3.1 - hero * 0.8;
          const body = car.getObjectByName('Body');
          body.visible = detail < 0.98;
          body.position.y += detail * 1.8;
          const distance =
            (zoom / (2 * Math.tan(Math.PI / 12))) *
            Math.max(phone ? 1.5 : 1.12, (phone ? 0.96 : 1.52) / camera.aspect);
          const theta = radioShot
            ? -0.59 + 0.69 * smooth(p, 0.755, 0.97)
            : 0.72 + 0.2 * smooth(p, 0.05, 0.22) + 1.38 * smooth(p, 0.22, 0.734);
          const elevation = radioShot
            ? 0.095
            : 0.32 + 0.31 * expand + 0.55 * detail - 0.31 * smooth(p, 0.53, 0.72);
          const target = new T.Vector3(
            0,
            radioShot ? 0.26 : 0.46 + expand * 0.39 * (1 - smooth(p, 0.53, 0.71)),
            0,
          );
          target.z = -0.39 * detail;
          camera.position.setFromSphericalCoords(distance, Math.PI / 2 - elevation, theta).add(target);
          camera.lookAt(target);
          camera.setViewOffset(
            w,
            h,
            phone ? 0 : -w * 0.14 * (1 - hero),
            phone ? -h * 0.055 : -h * 0.07 * hero,
            w,
            h,
          );
          renderer.render(scene, camera);
        },
        dispose() {
          radio.scene.remove(screen);
          texture.dispose();
          screenGeometry.dispose();
          screen.material.dispose();
          renderer.dispose();
          scene.clear();
        },
      };
    },
  };
}
