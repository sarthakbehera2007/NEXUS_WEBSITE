/**
 * Procedural PBR GLB Model Generator for NEXUS
 * Generates precision-engineered F1 RC Car and Telemetry Transmitter GLB files
 * with named sub-assemblies for scroll-driven animation.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Minimal FileReader polyfill for Node.js GLTFExporter binary output
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (this.onloadend) this.onloadend({ target: this });
        if (this.onload) this.onload({ target: this });
      });
    }
  };
}

const OUT_DIR = path.resolve('public/models');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Shared PBR Materials
const mats = {
  carbon: new THREE.MeshStandardMaterial({
    name: 'CarbonFiber',
    color: 0x16191f,
    metalness: 0.35,
    roughness: 0.42
  }),
  graphiteBody: new THREE.MeshPhysicalMaterial({
    name: 'GraphiteShell',
    color: 0x1c212b,
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12
  }),
  silverMetal: new THREE.MeshStandardMaterial({
    name: 'BrushedSilver',
    color: 0xc8d0da,
    metalness: 0.92,
    roughness: 0.24
  }),
  darkMetal: new THREE.MeshStandardMaterial({
    name: 'AnodizedGunmetal',
    color: 0x2c3340,
    metalness: 0.85,
    roughness: 0.32
  }),
  cyanAccent: new THREE.MeshStandardMaterial({
    name: 'CyanAnodize',
    color: 0x00e5ff,
    metalness: 0.6,
    roughness: 0.25,
    emissive: 0x004455,
    emissiveIntensity: 0.4
  }),
  rubber: new THREE.MeshStandardMaterial({
    name: 'SlickRubber',
    color: 0x111317,
    metalness: 0.05,
    roughness: 0.82
  }),
  copper: new THREE.MeshStandardMaterial({
    name: 'CopperWinding',
    color: 0xb86b35,
    metalness: 0.9,
    roughness: 0.28
  }),
  lipoWrap: new THREE.MeshStandardMaterial({
    name: 'LiPoHardcase',
    color: 0x1a1e26,
    metalness: 0.25,
    roughness: 0.48
  }),
  pcbGreen: new THREE.MeshStandardMaterial({
    name: 'PCBMatte',
    color: 0x0d2b26,
    metalness: 0.2,
    roughness: 0.55
  }),
  receiverLed: new THREE.MeshStandardMaterial({
    name: 'ReceiverLED',
    color: 0xff3b30,
    emissive: 0xff3b30,
    emissiveIntensity: 1.5,
    roughness: 0.2
  }),
  headlight: new THREE.MeshStandardMaterial({
    name: 'HeadlightLens',
    color: 0xd8f8ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.0,
    metalness: 0.1,
    roughness: 0.1
  }),
  screenMat: new THREE.MeshStandardMaterial({
    name: 'TelemetryScreen',
    color: 0x050a10,
    emissive: 0x002233,
    emissiveIntensity: 0.4,
    roughness: 0.15,
    metalness: 0.1
  })
};

function addMesh(parent, geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], name = '') {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  if (name) mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildF1RCCar() {
  const root = new THREE.Group();
  root.name = 'F1_RC_Car';

  // 1. CHASSIS
  const chassis = new THREE.Group();
  chassis.name = 'chassis';

  // Main carbon floor plank
  addMesh(chassis, new THREE.BoxGeometry(0.68, 0.025, 2.15), mats.carbon, [0, 0.08, 0]);
  // Tapered front nose floor
  addMesh(chassis, new THREE.BoxGeometry(0.32, 0.025, 0.55), mats.carbon, [0, 0.08, 1.25]);
  // Side floor aero skirts
  addMesh(chassis, new THREE.BoxGeometry(0.84, 0.018, 0.95), mats.carbon, [0, 0.075, -0.05]);
  // Rear diffuser fins
  for (let i = -2; i <= 2; i++) {
    addMesh(chassis, new THREE.BoxGeometry(0.018, 0.07, 0.34), mats.darkMetal, [i * 0.11, 0.095, -0.98]);
  }
  // Upper carbon spine
  addMesh(chassis, new THREE.BoxGeometry(0.24, 0.04, 1.35), mats.carbon, [0, 0.14, 0.05]);
  // Front & rear suspension wishbones (upper + lower A-arms)
  const armGeo = new THREE.BoxGeometry(0.48, 0.016, 0.045);
  [-1, 1].forEach((side) => {
    // Front
    addMesh(chassis, armGeo, mats.carbon, [side * 0.36, 0.14, 0.86], [0, side * -0.15, 0]);
    addMesh(chassis, armGeo, mats.carbon, [side * 0.36, 0.09, 0.86], [0, side * -0.15, 0]);
    // Rear
    addMesh(chassis, armGeo, mats.carbon, [side * 0.38, 0.15, -0.78], [0, side * 0.12, 0]);
    addMesh(chassis, armGeo, mats.carbon, [side * 0.38, 0.09, -0.78], [0, side * 0.12, 0]);
  });
  // CNC aluminum rear bulkhead / motor mount
  addMesh(chassis, new THREE.BoxGeometry(0.28, 0.16, 0.12), mats.silverMetal, [0, 0.16, -0.72]);
  root.add(chassis);

  // 2. WHEELS (4 sub-groups inside 'wheels')
  const wheels = new THREE.Group();
  wheels.name = 'wheels';

  const wheelConfigs = [
    { name: 'wheel_fl', pos: [-0.62, 0.18, 0.86], width: 0.22, radius: 0.18 },
    { name: 'wheel_fr', pos: [0.62, 0.18, 0.86], width: 0.22, radius: 0.18 },
    { name: 'wheel_rl', pos: [-0.64, 0.19, -0.78], width: 0.26, radius: 0.19 },
    { name: 'wheel_rr', pos: [0.64, 0.19, -0.78], width: 0.26, radius: 0.19 }
  ];

  wheelConfigs.forEach((cfg) => {
    const wGroup = new THREE.Group();
    wGroup.name = cfg.name;
    wGroup.position.set(...cfg.pos);

    const spinGroup = new THREE.Group();
    spinGroup.name = `${cfg.name}_spin`;

    // Tire outer barrel
    const tireGeo = new THREE.CylinderGeometry(cfg.radius, cfg.radius, cfg.width, 32);
    tireGeo.rotateZ(Math.PI / 2);
    addMesh(spinGroup, tireGeo, mats.rubber);

    // Sidewall rings
    const rimRadius = cfg.radius * 0.64;
    const rimGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, cfg.width + 0.01, 24);
    rimGeo.rotateZ(Math.PI / 2);
    addMesh(spinGroup, rimGeo, mats.darkMetal);

    // Metallic silver spokes (5 spokes)
    const sideSign = cfg.pos[0] > 0 ? 1 : -1;
    for (let s = 0; s < 5; s++) {
      const angle = (s / 5) * Math.PI * 2;
      const spoke = new THREE.BoxGeometry(0.018, rimRadius * 1.75, 0.025);
      addMesh(
        spinGroup,
        spoke,
        mats.silverMetal,
        [sideSign * (cfg.width * 0.48), 0, 0],
        [angle, 0, 0]
      );
    }

    // Center-lock cyan anodized nut
    const nutGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.04, 6);
    nutGeo.rotateZ(Math.PI / 2);
    addMesh(spinGroup, nutGeo, mats.cyanAccent, [sideSign * (cfg.width * 0.51), 0, 0]);

    // Brake disc inside wheel
    const discGeo = new THREE.CylinderGeometry(rimRadius * 0.85, rimRadius * 0.85, 0.015, 24);
    discGeo.rotateZ(Math.PI / 2);
    addMesh(spinGroup, discGeo, mats.silverMetal, [-sideSign * (cfg.width * 0.3), 0, 0]);

    wGroup.add(spinGroup);
    wheels.add(wGroup);
  });
  root.add(wheels);

  // 3. MOTOR (Brushless 540-scale finned motor)
  const motor = new THREE.Group();
  motor.name = 'motor';
  const canGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.24, 24);
  canGeo.rotateZ(Math.PI / 2);
  addMesh(motor, canGeo, mats.darkMetal, [0, 0.19, -0.58]);
  // Silver cooling fins
  for (let f = -3; f <= 3; f++) {
    const finGeo = new THREE.CylinderGeometry(0.098, 0.098, 0.012, 24);
    finGeo.rotateZ(Math.PI / 2);
    addMesh(motor, finGeo, mats.silverMetal, [f * 0.026, 0.19, -0.58]);
  }
  // Copper stator endbell hint + cyan endcap
  const endGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.025, 20);
  endGeo.rotateZ(Math.PI / 2);
  addMesh(motor, endGeo, mats.copper, [0.125, 0.19, -0.58]);
  addMesh(motor, new THREE.CylinderGeometry(0.02, 0.02, 0.08, 12).rotateZ(Math.PI / 2), mats.silverMetal, [-0.15, 0.19, -0.58]);
  root.add(motor);

  // 4. ESC (Electronic Speed Controller)
  const esc = new THREE.Group();
  esc.name = 'esc';
  addMesh(esc, new THREE.BoxGeometry(0.16, 0.075, 0.18), mats.darkMetal, [0, 0.16, -0.30]);
  // Aluminum heatsink fins
  for (let i = -2; i <= 2; i++) {
    addMesh(esc, new THREE.BoxGeometry(0.012, 0.03, 0.16), mats.silverMetal, [i * 0.03, 0.21, -0.30]);
  }
  // Capacitor bank
  addMesh(esc, new THREE.CylinderGeometry(0.022, 0.022, 0.06, 12), mats.cyanAccent, [-0.05, 0.17, -0.19]);
  addMesh(esc, new THREE.CylinderGeometry(0.022, 0.022, 0.06, 12), mats.cyanAccent, [0.05, 0.17, -0.19]);
  root.add(esc);

  // 5. BATTERY (2S LiPo Hardcase)
  const battery = new THREE.Group();
  battery.name = 'battery';
  addMesh(battery, new THREE.BoxGeometry(0.22, 0.085, 0.44), mats.lipoWrap, [0, 0.155, 0.08]);
  // Brushed silver top badge + cyan balance connector
  addMesh(battery, new THREE.BoxGeometry(0.16, 0.008, 0.30), mats.silverMetal, [0, 0.20, 0.08]);
  addMesh(battery, new THREE.BoxGeometry(0.04, 0.03, 0.05), mats.cyanAccent, [0.08, 0.17, -0.12]);
  root.add(battery);

  // 6. RECEIVER (2.4GHz Telemetry Receiver + Status LED)
  const receiver = new THREE.Group();
  receiver.name = 'receiver';
  addMesh(receiver, new THREE.BoxGeometry(0.11, 0.045, 0.15), mats.pcbGreen, [0, 0.155, 0.42]);
  addMesh(receiver, new THREE.BoxGeometry(0.115, 0.02, 0.155), mats.darkMetal, [0, 0.135, 0.42]);
  // Dual antennas
  addMesh(receiver, new THREE.CylinderGeometry(0.006, 0.006, 0.18, 8), mats.carbon, [-0.035, 0.25, 0.42], [0, 0, 0.12]);
  addMesh(receiver, new THREE.CylinderGeometry(0.006, 0.006, 0.18, 8), mats.carbon, [0.035, 0.25, 0.42], [0, 0, -0.12]);
  // Receiver LED (named for Scene 2 Binding state)
  addMesh(receiver, new THREE.SphereGeometry(0.016, 12, 12), mats.receiverLed, [0, 0.182, 0.45], [0, 0, 0], 'receiver_led');
  root.add(receiver);

  // 7. BODY SHELL (Sleek F1 Aero Shell - no real team branding)
  const bodyShell = new THREE.Group();
  bodyShell.name = 'body_shell';

  // Sculpted nosecone
  const noseGeo = new THREE.ConeGeometry(0.14, 0.95, 16);
  noseGeo.rotateX(Math.PI / 2);
  noseGeo.scale(1.1, 0.55, 1);
  addMesh(bodyShell, noseGeo, mats.graphiteBody, [0, 0.24, 1.05]);

  // Monocoque cockpit tub
  addMesh(bodyShell, new THREE.BoxGeometry(0.32, 0.18, 0.85), mats.graphiteBody, [0, 0.27, 0.22]);

  // Sidepods
  [-1, 1].forEach((side) => {
    addMesh(bodyShell, new THREE.BoxGeometry(0.24, 0.16, 0.95), mats.graphiteBody, [side * 0.28, 0.22, -0.05]);
    // Cyan intake trim
    addMesh(bodyShell, new THREE.BoxGeometry(0.21, 0.12, 0.03), mats.cyanAccent, [side * 0.28, 0.22, 0.43]);
    // Silver aero pinstripe
    addMesh(bodyShell, new THREE.BoxGeometry(0.015, 0.02, 0.88), mats.silverMetal, [side * 0.40, 0.26, -0.05]);
  });

  // Engine cover & shark fin
  addMesh(bodyShell, new THREE.BoxGeometry(0.22, 0.22, 0.65), mats.graphiteBody, [0, 0.32, -0.35]);
  addMesh(bodyShell, new THREE.BoxGeometry(0.02, 0.18, 0.58), mats.silverMetal, [0, 0.46, -0.42]);

  // Halo cockpit protection
  const haloGeo = new THREE.TorusGeometry(0.16, 0.018, 10, 24, Math.PI);
  haloGeo.rotateX(Math.PI / 2);
  addMesh(bodyShell, haloGeo, mats.silverMetal, [0, 0.39, 0.22]);
  addMesh(bodyShell, new THREE.CylinderGeometry(0.016, 0.016, 0.18, 10), mats.silverMetal, [0, 0.36, 0.38], [0.45, 0, 0]);

  // Front multi-element wing
  addMesh(bodyShell, new THREE.BoxGeometry(1.16, 0.022, 0.22), mats.carbon, [0, 0.11, 1.48]);
  addMesh(bodyShell, new THREE.BoxGeometry(1.12, 0.018, 0.12), mats.silverMetal, [0, 0.145, 1.42], [0.18, 0, 0]);
  [-1, 1].forEach((side) => {
    addMesh(bodyShell, new THREE.BoxGeometry(0.022, 0.14, 0.28), mats.graphiteBody, [side * 0.58, 0.15, 1.46]);
  });

  // Rear wing & endplates
  addMesh(bodyShell, new THREE.BoxGeometry(0.92, 0.025, 0.22), mats.carbon, [0, 0.56, -1.04], [-0.15, 0, 0]);
  addMesh(bodyShell, new THREE.BoxGeometry(0.90, 0.02, 0.12), mats.cyanAccent, [0, 0.62, -1.09], [-0.32, 0, 0]);
  [-1, 1].forEach((side) => {
    addMesh(bodyShell, new THREE.BoxGeometry(0.022, 0.36, 0.32), mats.graphiteBody, [side * 0.46, 0.44, -1.02]);
  });

  // Headlight pods (for Scene 3 Ignition)
  addMesh(bodyShell, new THREE.BoxGeometry(0.07, 0.028, 0.04), mats.headlight, [-0.13, 0.22, 1.35], [0, 0, 0], 'headlight_l');
  addMesh(bodyShell, new THREE.BoxGeometry(0.07, 0.028, 0.04), mats.headlight, [0.13, 0.22, 1.35], [0, 0, 0], 'headlight_r');

  root.add(bodyShell);
  return root;
}

function buildTransmitter() {
  const root = new THREE.Group();
  root.name = 'RC_Transmitter';

  // Main chassis body
  addMesh(root, new THREE.BoxGeometry(1.35, 0.85, 0.24), mats.graphiteBody, [0, 0, 0]);
  // Brushed silver faceplate bezel
  addMesh(root, new THREE.BoxGeometry(1.22, 0.72, 0.04), mats.silverMetal, [0, 0.02, 0.12]);
  // Ergonomic side grips
  [-1, 1].forEach((side) => {
    addMesh(root, new THREE.BoxGeometry(0.18, 0.76, 0.28), mats.rubber, [side * 0.68, -0.04, -0.02]);
  });

  // Telemetry OLED screen (named 'tx_screen' for dynamic CanvasTexture)
  addMesh(root, new THREE.PlaneGeometry(0.46, 0.28), mats.screenMat, [0, -0.14, 0.145], [0, 0, 0], 'tx_screen');

  // Dual CNC Gimbal Sticks
  [-1, 1].forEach((side, idx) => {
    const stickGroup = new THREE.Group();
    stickGroup.name = idx === 0 ? 'stick_l' : 'stick_r';
    stickGroup.position.set(side * 0.36, 0.14, 0.14);

    // Gimbal recessed ring
    const ringGeo = new THREE.TorusGeometry(0.13, 0.015, 10, 24);
    addMesh(root, ringGeo, mats.darkMetal, [side * 0.36, 0.14, 0.14]);

    // Stick shaft + knurled cyan crown
    addMesh(stickGroup, new THREE.CylinderGeometry(0.014, 0.016, 0.18, 12).rotateX(Math.PI / 2), mats.silverMetal, [0, 0, 0.09]);
    addMesh(stickGroup, new THREE.CylinderGeometry(0.045, 0.035, 0.035, 16).rotateX(Math.PI / 2), mats.cyanAccent, [0, 0, 0.18]);

    root.add(stickGroup);
  });

  // Top carry handle & 2.4GHz antenna
  addMesh(root, new THREE.BoxGeometry(0.75, 0.04, 0.06), mats.silverMetal, [0, 0.54, -0.04]);
  addMesh(root, new THREE.BoxGeometry(0.05, 0.14, 0.05), mats.darkMetal, [-0.35, 0.47, -0.04]);
  addMesh(root, new THREE.BoxGeometry(0.05, 0.14, 0.05), mats.darkMetal, [0.35, 0.47, -0.04]);

  const antenna = new THREE.Group();
  antenna.name = 'antenna';
  addMesh(antenna, new THREE.CylinderGeometry(0.018, 0.024, 0.55, 12), mats.carbon, [0, 0.68, -0.08], [-0.2, 0, 0]);
  addMesh(antenna, new THREE.CylinderGeometry(0.02, 0.02, 0.04, 12), mats.cyanAccent, [0, 0.94, -0.13], [-0.2, 0, 0]);
  root.add(antenna);

  return root;
}

async function exportGLB(sceneObj, filename) {
  const exporter = new GLTFExporter();
  const glbBuffer = await exporter.parseAsync(sceneObj, { binary: true });
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, Buffer.from(glbBuffer));
  const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`Generated ${outPath} (${kb} KB)`);
}

await exportGLB(buildF1RCCar(), 'rc-f1-car.glb');
await exportGLB(buildTransmitter(), 'transmitter.glb');
