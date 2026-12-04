import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export type MonumentFocusKey = 'all' | 'paket-a' | 'paket-b' | 'paket-c-ips';

export interface MonumentController {
  setFocus: (key: MonumentFocusKey) => void;
  setExploded: (exploded: boolean) => void;
  resetView: () => void;
  dispose: () => void;
}

interface VolumePartRig {
  key: Exclude<MonumentFocusKey, 'all'>;
  group: THREE.Group;
  coverMesh: THREE.Mesh;
  pagesMesh: THREE.Mesh;
  plaqueMesh: THREE.Mesh;
  ribbonMesh: THREE.Mesh;
  basePosition: THREE.Vector3;
  baseRotationY: number;
  currentLift: number;
  currentExplode: number;
  currentHover: number;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    ctx.fillStyle = '#F6F3EB';
    ctx.fillRect(0, 0, size, size);

    // Subtle limestone radial wash
    const radial = ctx.createRadialGradient(cx, cy, 40, cx, cy, 480);
    radial.addColorStop(0, '#FAF8F3');
    radial.addColorStop(0.7, '#EFECE2');
    radial.addColorStop(1, '#E2DDD0');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, size, size);

    // Concentric hairline rings
    const rings = [460, 420, 320, 190];
    rings.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 1 ? '#1B6B46' : '#C9C2B2';
      ctx.lineWidth = idx === 1 ? 3 : 1.5;
      ctx.stroke();
    });

    // 36 precision dial ticks
    for (let i = 0; i < 36; i += 1) {
      const angle = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      const rIn = major ? 426 : 440;
      const rOut = 456;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * rIn, cy + Math.sin(angle) * rIn);
      ctx.lineTo(cx + Math.cos(angle) * rOut, cy + Math.sin(angle) * rOut);
      ctx.strokeStyle = major ? '#522B83' : '#9DA69E';
      ctx.lineWidth = major ? 3 : 1.5;
      ctx.stroke();
    }

    ctx.fillStyle = '#50615A';
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PKBM BINTANG · TIGARAKSA', cx, cy + 370);
    ctx.font = '600 18px sans-serif';
    ctx.fillStyle = '#1B6B46';
    ctx.fillText('PENDIDIKAN KESETARAAN TERAKREDITASI B', cx, cy - 370);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(23, 43, 35, 0.44)');
    grad.addColorStop(0.55, 'rgba(23, 43, 35, 0.16)');
    grad.addColorStop(1, 'rgba(23, 43, 35, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createPagesTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F7F3E9';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? '#E5DFCE' : '#EFEAD9';
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createPlaqueTexture(
  code: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 464, 464);

    ctx.strokeStyle = '#E5A910';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, 428, 428);

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 170px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, 256, 225);

    ctx.fillStyle = '#172B23';
    ctx.font = '600 34px sans-serif';
    ctx.fillText(subtitle, 256, 365);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createStarShape(outerRadius: number, innerRadius: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createBookCoverShape(width: number, height: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export function mountBintangMonumentScene(
  container: HTMLElement,
  options: {
    reducedMotion: boolean;
    onSelectProgram: (key: MonumentFocusKey) => void;
    onContextLost?: () => void;
  }
): MonumentController {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 300);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeff3ef);
  scene.fog = new THREE.FogExp2(0xeff3ef, 0.045);

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 60);
  const defaultCamPos = new THREE.Vector3(0, 2.55, 6.2);
  const defaultTarget = new THREE.Vector3(0, 0.9, 0.05);
  camera.position.copy(defaultCamPos);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const disposables: Array<{ dispose: () => void }> = [];

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  disposables.push(envTarget);
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Balanced 3-point warm/cool studio lighting
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0xd6cebe, 0.72);
  hemiLight.position.set(0, 12, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff3de, 1.9);
  keyLight.position.set(4.6, 6.8, 4.4);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4.2;
  keyLight.shadow.camera.right = 4.2;
  keyLight.shadow.camera.top = 4.2;
  keyLight.shadow.camera.bottom = -4.2;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xfef3c7, 0.85);
  rimLight.position.set(-4.2, 3.6, -4.5);
  scene.add(rimLight);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const softbox = new THREE.RectAreaLight(0xfff8eb, 2.2, 4.5, 2.5);
    softbox.position.set(-2.8, 4.2, 3.2);
    softbox.lookAt(0, 1.0, 0);
    scene.add(softbox);
  }

  // Contact shadow plane grounded at y = 0.005
  const contactTex = createContactShadowTexture();
  disposables.push(contactTex);
  const contactGeo = new THREE.PlaneGeometry(6.8, 6.8);
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  disposables.push(contactGeo, contactMat);
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.005;
  scene.add(contactShadow);

  // Architectural Stepped Plinth Group
  const plinthGroup = new THREE.Group();
  plinthGroup.position.set(0, 0.02, 0);
  scene.add(plinthGroup);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xe6e2d8,
    roughness: 0.72,
    metalness: 0.05,
  });
  const topStoneMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f3,
    roughness: 0.56,
    metalness: 0.05,
  });
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe5a910,
    metalness: 0.94,
    roughness: 0.16,
    anisotropy: 0.8,
    clearcoat: 0.35,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x172b23,
    roughness: 0.42,
    metalness: 0.74,
  });
  disposables.push(stoneMat, topStoneMat, brassMat, bronzeMat);

  const baseStepGeo = new THREE.CylinderGeometry(2.38, 2.54, 0.2, 64);
  const baseStep = new THREE.Mesh(baseStepGeo, stoneMat);
  baseStep.position.y = 0.1;
  baseStep.receiveShadow = true;
  baseStep.castShadow = true;
  plinthGroup.add(baseStep);

  const upperStepGeo = new THREE.CylinderGeometry(2.04, 2.14, 0.16, 64);
  const upperStep = new THREE.Mesh(upperStepGeo, topStoneMat);
  upperStep.position.y = 0.28;
  upperStep.receiveShadow = true;
  upperStep.castShadow = true;
  plinthGroup.add(upperStep);

  const bezelGeo = new THREE.TorusGeometry(2.05, 0.032, 16, 72);
  const bezel = new THREE.Mesh(bezelGeo, brassMat);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.y = 0.36;
  plinthGroup.add(bezel);

  const dialTex = createDialTexture(maxAniso);
  const dialGeo = new THREE.CircleGeometry(1.98, 64);
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    roughness: 0.52,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(baseStepGeo, upperStepGeo, bezelGeo, dialTex, dialGeo, dialMat);
  const dialDisc = new THREE.Mesh(dialGeo, dialMat);
  dialDisc.rotation.x = -Math.PI / 2;
  dialDisc.position.y = 0.362;
  dialDisc.receiveShadow = true;
  plinthGroup.add(dialDisc);

  // Central Bintang Astrolabe Column at z = -0.34
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 0.38, -0.36);
  scene.add(crestGroup);

  const lathePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.26, 0.08),
    new THREE.Vector2(0.14, 0.16),
    new THREE.Vector2(0.11, 0.7),
    new THREE.Vector2(0.19, 0.8),
    new THREE.Vector2(0.08, 0.88),
    new THREE.Vector2(0.0, 0.88),
  ];
  const columnGeo = new THREE.LatheGeometry(lathePts, 36);
  const columnMesh = new THREE.Mesh(columnGeo, bronzeMat);
  columnMesh.castShadow = true;
  columnMesh.receiveShadow = true;
  crestGroup.add(columnMesh);

  const collarGeo = new THREE.TorusGeometry(0.19, 0.025, 14, 48);
  const collarMesh = new THREE.Mesh(collarGeo, brassMat);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.y = 0.8;
  crestGroup.add(collarMesh);

  const gimbalPivot = new THREE.Group();
  gimbalPivot.position.set(0, 1.48, 0);
  crestGroup.add(gimbalPivot);

  const outerGimbalGeo = new THREE.TorusGeometry(0.6, 0.028, 16, 64);
  const outerGimbalMat = new THREE.MeshStandardMaterial({
    color: 0x1b6b46,
    roughness: 0.28,
    metalness: 0.78,
  });
  const outerGimbal = new THREE.Mesh(outerGimbalGeo, outerGimbalMat);
  outerGimbal.castShadow = true;
  gimbalPivot.add(outerGimbal);

  const innerGimbalGeo = new THREE.TorusGeometry(0.46, 0.022, 16, 64);
  const innerGimbalMat = new THREE.MeshStandardMaterial({
    color: 0x522b83,
    roughness: 0.32,
    metalness: 0.72,
  });
  const innerGimbal = new THREE.Mesh(innerGimbalGeo, innerGimbalMat);
  innerGimbal.rotation.y = Math.PI / 4;
  gimbalPivot.add(innerGimbal);

  const coreGlassGeo = new THREE.SphereGeometry(0.24, 28, 24);
  const coreGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf8f3,
    roughness: 0.08,
    metalness: 0,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 1,
    ior: 1.52,
    thickness: 0.6,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const coreGlass = new THREE.Mesh(coreGlassGeo, coreGlassMat);
  coreGlass.renderOrder = 2;
  gimbalPivot.add(coreGlass);

  const starShape = createStarShape(0.32, 0.14, 5);
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  starGeo.center();
  const starMesh = new THREE.Mesh(starGeo, brassMat);
  starMesh.castShadow = true;
  gimbalPivot.add(starMesh);

  disposables.push(
    columnGeo,
    collarGeo,
    outerGimbalGeo,
    outerGimbalMat,
    innerGimbalGeo,
    innerGimbalMat,
    coreGlassGeo,
    coreGlassMat,
    starGeo
  );

  // Three Composite Kesetaraan Learning Volumes (Paket A, Paket B, Paket C IPS)
  const pagesTex = createPagesTexture(maxAniso);
  const pagesMat = new THREE.MeshStandardMaterial({
    map: pagesTex,
    roughness: 0.92,
    metalness: 0.0,
  });
  disposables.push(pagesTex, pagesMat);

  const volumeSpecs: Array<{
    key: Exclude<MonumentFocusKey, 'all'>;
    code: string;
    subtitle: string;
    colorHex: string;
    colorNum: number;
    pos: [number, number, number];
    rotY: number;
  }> = [
    {
      key: 'paket-a',
      code: 'A',
      subtitle: 'SETARA SD',
      colorHex: '#1B6B46',
      colorNum: 0x1b6b46,
      pos: [-1.18, 0.382, 0.42],
      rotY: 0.34,
    },
    {
      key: 'paket-b',
      code: 'B',
      subtitle: 'SETARA SMP',
      colorHex: '#522B83',
      colorNum: 0x522b83,
      pos: [0.0, 0.382, 0.92],
      rotY: 0.0,
    },
    {
      key: 'paket-c-ips',
      code: 'C',
      subtitle: 'IPS · SMA',
      colorHex: '#B82826',
      colorNum: 0xb82826,
      pos: [1.18, 0.382, 0.42],
      rotY: -0.34,
    },
  ];

  const volumeRigs: VolumePartRig[] = [];
  const clickProxies: THREE.Object3D[] = [];

  const coverShape = createBookCoverShape(0.62, 0.84, 0.04);
  const coverGeo = new THREE.ExtrudeGeometry(coverShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  coverGeo.center();

  const pagesGeo = new THREE.BoxGeometry(0.56, 0.77, 0.11);
  const standGeo = new THREE.BoxGeometry(0.68, 0.05, 0.32);
  const plaqueGeo = new THREE.PlaneGeometry(0.44, 0.56);
  const bandGeo = new THREE.BoxGeometry(0.06, 0.04, 0.18);
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.44, 0.0),
    new THREE.Vector3(0.09, 0.52, 0.04),
    new THREE.Vector3(0.09, 0.36, 0.09),
  ]);
  const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 16, 0.014, 8, false);
  const proxyGeo = new THREE.BoxGeometry(0.84, 1.05, 0.65);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

  disposables.push(coverGeo, pagesGeo, standGeo, plaqueGeo, bandGeo, ribbonGeo, proxyGeo, proxyMat);

  for (const spec of volumeSpecs) {
    const group = new THREE.Group();
    group.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    group.rotation.y = spec.rotY;
    scene.add(group);

    // 1. Stepped bronze stand grounded flush on plinth
    const standMesh = new THREE.Mesh(standGeo, bronzeMat);
    standMesh.position.set(0, 0.025, 0);
    standMesh.castShadow = true;
    standMesh.receiveShadow = true;
    group.add(standMesh);

    // 2. Hardcover cloth casing
    const clothMat = new THREE.MeshStandardMaterial({
      color: spec.colorNum,
      roughness: 0.78,
      metalness: 0.06,
    });
    const coverMesh = new THREE.Mesh(coverGeo, clothMat);
    coverMesh.position.set(0, 0.49, 0);
    coverMesh.castShadow = true;
    coverMesh.receiveShadow = true;
    group.add(coverMesh);

    // 3. Cream paper page block recessed cleanly inside cover fore-edge
    const pagesMesh = new THREE.Mesh(pagesGeo, pagesMat);
    pagesMesh.position.set(0.055, 0.49, 0.0);
    pagesMesh.castShadow = true;
    group.add(pagesMesh);

    // 4. Front engraved emblem plaque flush on front cover face
    const plaqueTex = createPlaqueTexture(spec.code, spec.subtitle, spec.colorHex, maxAniso);
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: plaqueTex,
      roughness: 0.38,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaqueMesh.position.set(-0.01, 0.5, 0.088);
    group.add(plaqueMesh);

    // 5. Spine brass bands attached cleanly on left edge
    [-0.24, 0, 0.24].forEach((offsetY) => {
      const band = new THREE.Mesh(bandGeo, brassMat);
      band.position.set(-0.29, 0.49 + offsetY, 0);
      group.add(band);
    });

    // 6. Gold woven bookmark ribbon
    const ribbonMesh = new THREE.Mesh(ribbonGeo, brassMat);
    ribbonMesh.position.set(0, 0.48, 0.02);
    group.add(ribbonMesh);

    // Proxy hitbox on raycast layer 1
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.position.set(0, 0.52, 0);
    proxy.layers.set(1);
    proxy.userData.programKey = spec.key;
    group.add(proxy);
    clickProxies.push(proxy);

    disposables.push(clothMat, plaqueTex, plaqueMat);

    volumeRigs.push({
      key: spec.key,
      group,
      coverMesh,
      pagesMesh,
      plaqueMesh,
      ribbonMesh,
      basePosition: new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]),
      baseRotationY: spec.rotY,
      currentLift: 0,
      currentExplode: 0,
      currentHover: 0,
    });
  }

  // Instanced ambient warm motes (48 items)
  const moteCount = 48;
  const moteGeo = new THREE.OctahedronGeometry(0.022, 0);
  const moteMat = new THREE.MeshStandardMaterial({
    color: 0xe5a910,
    roughness: 0.25,
    metalness: 0.85,
  });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  motes.frustumCulled = false;
  const moteSeeds: Array<{ angle: number; radius: number; y: number; speed: number; phase: number }> =
    [];
  for (let i = 0; i < moteCount; i += 1) {
    const angle = (i / moteCount) * Math.PI * 2;
    const radius = 1.45 + ((i * 37) % 100) * 0.016;
    const y = 0.55 + ((i * 53) % 100) * 0.021;
    moteSeeds.push({
      angle,
      radius,
      y,
      speed: 0.14 + (i % 5) * 0.03,
      phase: i * 0.7,
    });
    _dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    _dummy.scale.setScalar(0.75 + (i % 4) * 0.15);
    _dummy.updateMatrix();
    motes.setMatrixAt(i, _dummy.matrix);
    _color.setHex(i % 3 === 0 ? 0xe5a910 : i % 3 === 1 ? 0x1b6b46 : 0x522b83);
    motes.setColorAt(i, _color);
  }
  motes.instanceMatrix.needsUpdate = true;
  if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
  motes.computeBoundingSphere();
  scene.add(motes);
  disposables.push(moteGeo, moteMat);

  // OrbitControls with gentle constraints
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.9;
  controls.maxDistance = 7.4;
  controls.minPolarAngle = Math.PI * 0.16;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.target.copy(defaultTarget);

  let activeFocus: MonumentFocusKey = 'all';
  let exploded = false;
  let hoveredKey: MonumentFocusKey | null = null;
  let transitionActive = false;
  const desiredCamPos = defaultCamPos.clone();
  const desiredTarget = defaultTarget.clone();

  controls.addEventListener('start', () => {
    transitionActive = false;
  });

  function updateDesiredCamera(key: MonumentFocusKey) {
    if (key === 'all') {
      desiredCamPos.copy(defaultCamPos);
      desiredTarget.copy(defaultTarget);
    } else if (key === 'paket-a') {
      desiredCamPos.set(-2.35, 1.82, 3.35);
      desiredTarget.set(-1.12, 0.92, 0.42);
    } else if (key === 'paket-b') {
      desiredCamPos.set(0.0, 1.88, 3.65);
      desiredTarget.set(0.0, 0.95, 0.85);
    } else {
      desiredCamPos.set(2.35, 1.82, 3.35);
      desiredTarget.set(1.12, 0.92, 0.42);
    }
    transitionActive = true;
  }

  // Throttled Raycaster on Layer 1
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointer = new THREE.Vector2();
  let lastMoveTime = 0;
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(ev: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function onPointerMove(ev: PointerEvent) {
    const now = performance.now();
    if (now - lastMoveTime < 40) return;
    lastMoveTime = now;
    updatePointer(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickProxies, false);
    const hitKey = (hits[0]?.object.userData.programKey as MonumentFocusKey | undefined) ?? null;
    if (hitKey !== hoveredKey) {
      hoveredKey = hitKey;
      renderer.domElement.style.cursor = hitKey ? 'pointer' : 'grab';
    }
  }

  function onPointerDown(ev: PointerEvent) {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
  }

  function onPointerUp(ev: PointerEvent) {
    const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
    if (dist > 6) return;
    updatePointer(ev);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickProxies, false);
    const hitKey = hits[0]?.object.userData.programKey as MonumentFocusKey | undefined;
    if (hitKey) {
      const nextKey = activeFocus === hitKey ? 'all' : hitKey;
      activeFocus = nextKey;
      updateDesiredCamera(nextKey);
      options.onSelectProgram(nextKey);
    }
  }

  renderer.domElement.style.cursor = 'grab';
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  function onContextLost(ev: Event) {
    ev.preventDefault();
    options.onContextLost?.();
  }
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  // ResizeObserver for crisp viewport sizing
  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 300);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(container);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Animation loop respecting Software WebGL afterDraw pacing
  let disposed = false;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsedTotal = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function stepFrame() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;
    if (!options.reducedMotion) {
      elapsedTotal += dt;
    }

    // Smooth camera preset damping
    if (transitionActive) {
      camera.position.lerp(desiredCamPos, 1 - Math.exp(-5.2 * dt));
      controls.target.lerp(desiredTarget, 1 - Math.exp(-5.8 * dt));
      if (
        camera.position.distanceTo(desiredCamPos) < 0.015 &&
        controls.target.distanceTo(desiredTarget) < 0.015
      ) {
        transitionActive = false;
      }
    }
    controls.update();

    // Central Bintang Crest smooth rotation & gimbal separation
    if (!options.reducedMotion) {
      starMesh.rotation.y = elapsedTotal * 0.45;
      outerGimbal.rotation.y = elapsedTotal * 0.28;
      outerGimbal.rotation.x = Math.sin(elapsedTotal * 0.5) * 0.16;
      innerGimbal.rotation.z = -elapsedTotal * 0.34;
    }
    const targetCrestScale = exploded ? 1.18 : 1.0;
    const nextCrestScale = THREE.MathUtils.damp(gimbalPivot.scale.x, targetCrestScale, 6, dt);
    gimbalPivot.scale.setScalar(nextCrestScale);

    // Three Kesetaraan Learning Volumes damping
    for (let i = 0; i < volumeRigs.length; i += 1) {
      const rig = volumeRigs[i];
      const isSelected = activeFocus === rig.key;
      const isHovered = hoveredKey === rig.key;
      const targetLift = isSelected ? 0.24 : isHovered ? 0.09 : 0;
      const targetExplode = exploded ? 1 : 0;
      const targetHover = isHovered || isSelected ? 1 : 0;

      rig.currentLift = THREE.MathUtils.damp(rig.currentLift, targetLift, 7, dt);
      rig.currentExplode = THREE.MathUtils.damp(rig.currentExplode, targetExplode, 6, dt);
      rig.currentHover = THREE.MathUtils.damp(rig.currentHover, targetHover, 7, dt);

      const gentleBob =
        !options.reducedMotion && isSelected ? Math.sin(elapsedTotal * 2.2) * 0.025 : 0;
      rig.group.position.y = rig.basePosition.y + rig.currentLift + gentleBob;

      const targetScale = 1 + rig.currentHover * 0.05;
      rig.group.scale.setScalar(targetScale);

      // Explode layers cleanly on depth/Y without Z-fighting
      rig.coverMesh.position.z = -rig.currentExplode * 0.14;
      rig.pagesMesh.position.z = rig.currentExplode * 0.04;
      rig.plaqueMesh.position.z = 0.088 + rig.currentExplode * 0.22;
      rig.ribbonMesh.position.y = 0.48 + rig.currentExplode * 0.14;
    }

    // Ambient instanced motes drift
    if (!options.reducedMotion) {
      for (let i = 0; i < moteCount; i += 1) {
        const s = moteSeeds[i];
        const a = s.angle + elapsedTotal * s.speed;
        const bobY = s.y + Math.sin(elapsedTotal * 1.1 + s.phase) * 0.09;
        _vec3A.set(Math.cos(a) * s.radius, bobY, Math.sin(a) * s.radius);
        _vec3B.set(0.75 + (i % 4) * 0.14, 0.75 + (i % 4) * 0.14, 0.75 + (i % 4) * 0.14);
        _dummy.position.copy(_vec3A);
        _dummy.rotation.set(elapsedTotal * 0.5 + s.phase, a, 0);
        _dummy.scale.copy(_vec3B);
        _dummy.updateMatrix();
        motes.setMatrixAt(i, _dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(stepFrame);
    } else {
      frameId = window.requestAnimationFrame(stepFrame);
    }
  }

  stepFrame();

  return {
    setFocus(key: MonumentFocusKey) {
      activeFocus = key;
      updateDesiredCamera(key);
    },
    setExploded(nextExploded: boolean) {
      exploded = nextExploded;
    },
    resetView() {
      activeFocus = 'all';
      exploded = false;
      updateDesiredCamera('all');
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
