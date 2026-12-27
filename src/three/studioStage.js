import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Sets up the Three.js PBR Studio Stage, loads GLB models with real progress,
 * and exposes named sub-assemblies for Scenes 1-4.
 */
export async function initStudioStage(onProgress) {
  const canvas = document.getElementById('webgl-stage');
  const isMobile = window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  // Studio environment reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(2.8, 1.55, 3.3);
  camera.lookAt(0, 0.2, 0);

  // Soft Studio Lighting
  const ambient = new THREE.AmbientLight(0xdbe4f0, 0.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  keyLight.position.set(3.5, 5.5, 3.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -3;
  keyLight.shadow.camera.right = 3;
  keyLight.shadow.camera.top = 3;
  keyLight.shadow.camera.bottom = -3;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x00e5ff, 1.5);
  rimLight.position.set(-4, 2.5, -3.5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x9bb5d4, 0.9, 12);
  fillLight.position.set(-2.5, 1.2, 2.5);
  scene.add(fillLight);

  // Studio Ground Shadow Plane + Subtle Turntable Ring
  const groundGeo = new THREE.PlaneGeometry(24, 24);
  const groundMat = new THREE.ShadowMaterial({ opacity: 0.52 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  const ringGeo = new THREE.RingGeometry(1.55, 1.58, 64);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.16
  });
  const studioRing = new THREE.Mesh(ringGeo, ringMat);
  studioRing.position.y = 0.002;
  scene.add(studioRing);

  // Load GLB Models with real byte/item progress
  const manager = new THREE.LoadingManager();
  const modelProgress = { car: 0, tx: 0 };

  const emitProgress = (label) => {
    const avg = (modelProgress.car + modelProgress.tx) / 2;
    if (onProgress) onProgress(Math.round(avg * 100), label);
  };

  const loader = new GLTFLoader(manager);

  const loadModel = (url, key, label) =>
    new Promise((resolve, reject) => {
      loader.load(
        url,
        (gltf) => {
          modelProgress[key] = 1;
          emitProgress(`${label} ready`);
          resolve(gltf.scene);
        },
        (xhr) => {
          if (xhr.lengthComputable && xhr.total > 0) {
            modelProgress[key] = Math.min(0.98, xhr.loaded / xhr.total);
            emitProgress(`Loading ${label}...`);
          }
        },
        (err) => reject(err)
      );
    });

  const [carRoot, txRoot] = await Promise.all([
    loadModel('./models/rc-f1-car.glb', 'car', 'F1 RC Chassis'),
    loadModel('./models/transmitter.glb', 'tx', '2.4GHz Transmitter')
  ]);

  // Enable shadows on all loaded meshes
  [carRoot, txRoot].forEach((root) => {
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  });

  scene.add(carRoot);

  // Transmitter setup (initially hidden below/off-frame until Scene 2)
  txRoot.position.set(1.65, -2.5, 0.35);
  txRoot.rotation.set(-0.22, -0.45, 0);
  txRoot.visible = false;
  scene.add(txRoot);

  // Dynamic CanvasTexture for Transmitter OLED Screen
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 320;
  const sCtx = screenCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;

  const txScreenMesh = txRoot.getObjectByName('tx_screen');
  if (txScreenMesh) {
    txScreenMesh.material = new THREE.MeshBasicMaterial({ map: screenTexture });
  }

  function updateTxScreen(progress, isBound) {
    sCtx.fillStyle = '#050b12';
    sCtx.fillRect(0, 0, 512, 320);

    // Subtle border
    sCtx.strokeStyle = isBound ? '#00e676' : '#00e5ff';
    sCtx.lineWidth = 4;
    sCtx.strokeRect(10, 10, 492, 300);

    sCtx.fillStyle = '#7f8a99';
    sCtx.font = 'bold 20px monospace';
    sCtx.fillText('NEXUS // FHSS-4 TELEMETRY', 28, 48);

    sCtx.fillStyle = isBound ? '#00e676' : '#00e5ff';
    sCtx.font = 'bold 44px sans-serif';
    sCtx.fillText(isBound ? 'BOUND' : 'BINDING...', 28, 125);

    // Progress bar
    sCtx.fillStyle = '#14202e';
    sCtx.fillRect(28, 165, 456, 30);
    sCtx.fillStyle = isBound ? '#00e676' : '#00e5ff';
    sCtx.fillRect(28, 165, Math.round(456 * Math.min(1, Math.max(0, progress))), 30);

    sCtx.fillStyle = '#c8d0da';
    sCtx.font = '22px monospace';
    sCtx.fillText(isBound ? 'CH1-CH4 LOCKED • 2.1ms' : `SYNC ${Math.round(progress * 100)}%`, 28, 245);
    screenTexture.needsUpdate = true;
  }
  updateTxScreen(0, false);

  // Headlight SpotLight + Light Trails for Scene 3 Ignition
  const headlightBeam = new THREE.SpotLight(0x00e5ff, 0, 8, Math.PI / 5, 0.5, 1.2);
  headlightBeam.position.set(0, 0.25, 1.38);
  headlightBeam.target.position.set(0, 0.05, 4.5);
  carRoot.add(headlightBeam);
  carRoot.add(headlightBeam.target);

  const trailGeo = new THREE.BoxGeometry(0.035, 0.018, 1.0);
  const trailMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0
  });
  const trailLeft = new THREE.Mesh(trailGeo, trailMat);
  const trailRight = new THREE.Mesh(trailGeo, trailMat.clone());
  trailLeft.position.set(-0.55, 0.08, -1.5);
  trailRight.position.set(0.55, 0.08, -1.5);
  carRoot.add(trailLeft);
  carRoot.add(trailRight);

  // Collect named car parts
  const parts = {
    chassis: carRoot.getObjectByName('chassis'),
    wheels: carRoot.getObjectByName('wheels'),
    wheelSpins: [
      carRoot.getObjectByName('wheel_fl_spin'),
      carRoot.getObjectByName('wheel_fr_spin'),
      carRoot.getObjectByName('wheel_rl_spin'),
      carRoot.getObjectByName('wheel_rr_spin')
    ].filter(Boolean),
    motor: carRoot.getObjectByName('motor'),
    esc: carRoot.getObjectByName('esc'),
    battery: carRoot.getObjectByName('battery'),
    receiver: carRoot.getObjectByName('receiver'),
    receiverLed: carRoot.getObjectByName('receiver_led'),
    body_shell: carRoot.getObjectByName('body_shell'),
    headlightL: carRoot.getObjectByName('headlight_l'),
    headlightR: carRoot.getObjectByName('headlight_r')
  };

  const txParts = {
    stickL: txRoot.getObjectByName('stick_l'),
    stickR: txRoot.getObjectByName('stick_r')
  };

  // Resize handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Render loop
  let active = true;
  function renderLoop() {
    if (!active) return;
    renderer.render(scene, camera);
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  return {
    scene,
    camera,
    renderer,
    carRoot,
    txRoot,
    parts,
    txParts,
    studioRing,
    headlightBeam,
    trailLeft,
    trailRight,
    updateTxScreen,
    destroy: () => {
      active = false;
      pmrem.dispose();
      renderer.dispose();
    }
  };
}
