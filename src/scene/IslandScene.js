import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CONFIG } from '../config/siteConfig.js';

const DECK_Y = 0.45;
const ISLAND_RADIUS = 16.5;
const WALK_RADIUS = 14.5;

const ZONE_RADIUS = {
  cruise: 5.2,
  gallery: 5.0,
  bonfire: 4.3,
  letter: 3.7,
  dancefloor: 4.6,
  ferriswheel: 5.8,
  heart: 3.5,
};

// Create a soft radial glow texture procedurally (no external files)
function createGlowTexture(inner = 'rgba(255,245,220,1)', mid = 'rgba(255,180,140,0.42)') {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.32, mid);
  g.addColorStop(1, 'rgba(255,160,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// Create a warm planked wooden deck texture procedurally
function createWoodDeckTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5f4338';
  ctx.fillRect(0, 0, size, size);

  const plankCount = 14;
  const plankH = size / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = 86 + ((i * 19) % 24) - 10;
    ctx.fillStyle = `rgb(${shade + 12}, ${Math.round(shade * 0.72)}, ${Math.round(shade * 0.56)})`;
    ctx.fillRect(0, i * plankH + 2, size, plankH - 4);
    ctx.fillStyle = 'rgba(32, 18, 14, 0.55)';
    ctx.fillRect(0, i * plankH, size, 2);

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(48, 28, 20, 0.16)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 3; g++) {
      const y = i * plankH + 6 + g * (plankH * 0.25);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(size * 0.3, y + 3, size * 0.7, y - 3, size, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Create a glowing neon sign canvas texture
function createNeonSignTexture(text, opts = {}) {
  const width = opts.width || 1024;
  const height = opts.height || 200;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.beginPath();
    ctx.roundRect(14, 14, width - 28, height - 28, 28);
    ctx.fill();
  }
  if (opts.borderColor) {
    ctx.strokeStyle = opts.borderColor;
    ctx.lineWidth = 6;
    ctx.shadowColor = opts.borderColor;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(18, 18, width - 36, height - 36, 26);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = opts.fontSize || 62;
  ctx.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`;

  // Layered neon glow
  ctx.shadowColor = opts.glowColor || '#ff6fb5';
  ctx.shadowBlur = opts.blur || 28;
  ctx.fillStyle = opts.color || '#fff1f7';
  ctx.fillText(text, width / 2, height / 2 + 2);

  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, width / 2, height / 2 + 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Procedural gradient art canvas for the 3D gallery pavilion frames (zero external URL errors)
function createGalleryFrameTexture(title, colors) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 384);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 384);

  // Soft glowing orb
  const orb = ctx.createRadialGradient(256, 165, 10, 256, 165, 150);
  orb.addColorStop(0, 'rgba(255,244,214,0.88)');
  orb.addColorStop(0.5, 'rgba(255,190,150,0.25)');
  orb.addColorStop(1, 'rgba(255,190,150,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 512, 384);

  // Heart silhouette
  ctx.fillStyle = 'rgba(255,247,237,0.9)';
  ctx.beginPath();
  ctx.moveTo(256, 200);
  ctx.bezierCurveTo(256, 195, 224, 175, 224, 156);
  ctx.bezierCurveTo(224, 140, 244, 134, 256, 148);
  ctx.bezierCurveTo(268, 134, 288, 140, 288, 156);
  ctx.bezierCurveTo(288, 175, 256, 195, 256, 200);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,247,237,0.94)';
  ctx.font = '600 26px Georgia, serif';
  ctx.fillText(title, 256, 305);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Watercolor pink floral dress fallback texture matching Sakshi's dress in the reference photo
function createFloralDressTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Soft blush-white fabric base
  const base = ctx.createLinearGradient(0, 0, 0, size);
  base.addColorStop(0, '#fff7f9');
  base.addColorStop(0.55, '#fce9ef');
  base.addColorStop(1, '#f7dce5');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  const drawRose = (cx, cy, r, alpha = 0.9) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha;
    // Soft sage-green watercolor leaves around the bloom
    ctx.fillStyle = '#a3b8a2';
    for (let i = 0; i < 3; i++) {
      const ang = i * 2.1 + 0.3;
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(r * 1.12, 0, r * 0.56, r * 0.25, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Outer blush petals
    ctx.fillStyle = '#f8b4cb';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // Layered rose petals
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.fillStyle = p % 2 === 0 ? '#f472b6' : '#f9a8d4';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.42, r * 0.3, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // Deep pink center bud
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Scattered watercolor roses & buds
  drawRose(120, 120, 38, 0.85);
  drawRose(340, 150, 44, 0.9);
  drawRose(230, 270, 52, 0.92);
  drawRose(90, 360, 36, 0.82);
  drawRose(410, 355, 42, 0.88);
  drawRose(270, 445, 34, 0.8);
  drawRose(445, 65, 26, 0.72);
  drawRose(40, 225, 24, 0.7);
  drawRose(195, 75, 22, 0.7);
  drawRose(375, 460, 24, 0.72);

  // Subtle scattered tiny blossoms
  for (let i = 0; i < 28; i++) {
    const x = (i * 97) % size;
    const y = (i * 151) % size;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(244,114,182,0.42)' : 'rgba(249,168,212,0.5)';
    ctx.beginPath();
    ctx.arc(x, y, 5 + (i % 5), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Expressive stylized face decal fallback texture (used until optional *-portrait.jpg is added)
function createPortraitFaceFallbackTexture(isSakshi) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Fair warm peach skin base
  ctx.fillStyle = isSakshi ? '#fce2d0' : '#f7d9c4';
  ctx.fillRect(0, 0, size, size);

  // Soft blush on cheeks
  const blushColor = isSakshi ? 'rgba(235, 118, 130, 0.36)' : 'rgba(210, 110, 100, 0.22)';
  for (const cx of [70, 186]) {
    const bg = ctx.createRadialGradient(cx, 152, 2, cx, 152, 34);
    bg.addColorStop(0, blushColor);
    bg.addColorStop(1, 'rgba(235, 118, 130, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - 36, 118, 72, 68);
  }

  // Eyebrows
  ctx.strokeStyle = '#1b1418';
  ctx.lineWidth = isSakshi ? 7 : 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(64, 92);
  ctx.quadraticCurveTo(88, 78, 112, 88);
  ctx.moveTo(144, 88);
  ctx.quadraticCurveTo(168, 78, 192, 92);
  ctx.stroke();

  // Eyes (bigger & bright for Sakshi, warm & crisp for Prathamesh)
  for (const ex of [88, 168]) {
    const ry = isSakshi ? 19 : 13;
    const rx = isSakshi ? 21 : 17;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 118, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d1519';
    ctx.lineWidth = isSakshi ? 4.5 : 3;
    ctx.stroke();

    // Dark brown iris
    ctx.fillStyle = '#2d1c16';
    ctx.beginPath();
    ctx.arc(ex, 118, isSakshi ? 12.5 : 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#110b0e';
    ctx.beginPath();
    ctx.arc(ex, 118, isSakshi ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    // Eye sparkle
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(ex - 4, 114, isSakshi ? 3.8 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle nose bridge & tip shadow
  ctx.strokeStyle = 'rgba(182, 124, 96, 0.35)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(128, 126);
  ctx.quadraticCurveTo(132, 146, 123, 150);
  ctx.stroke();

  // Light beard stubble & neat mustache for Prathamesh
  if (!isSakshi) {
    const beardGrad = ctx.createRadialGradient(128, 198, 20, 128, 198, 86);
    beardGrad.addColorStop(0, 'rgba(38, 28, 24, 0.34)');
    beardGrad.addColorStop(1, 'rgba(38, 28, 24, 0)');
    ctx.fillStyle = beardGrad;
    ctx.fillRect(36, 160, 184, 96);

    ctx.strokeStyle = '#1e1616';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(100, 169);
    ctx.quadraticCurveTo(128, 156, 156, 169);
    ctx.stroke();
  }

  // Warm smile
  ctx.strokeStyle = isSakshi ? '#a95553' : '#6d3c34';
  ctx.lineWidth = isSakshi ? 6 : 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(104, 182);
  ctx.quadraticCurveTo(128, isSakshi ? 198 : 194, 152, 182);
  ctx.stroke();

  if (isSakshi) {
    ctx.fillStyle = 'rgba(210, 108, 114, 0.38)';
    ctx.beginPath();
    ctx.moveTo(104, 182);
    ctx.quadraticCurveTo(128, 198, 152, 182);
    ctx.quadraticCurveTo(128, 187, 104, 182);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Create a small heart 3D mesh for floating charms & hug particles
function createHeartMesh(colorHex = 0xff6b9d, size = 0.25) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0, -0.3, -0.5, -0.3, -0.5, 0.1);
  shape.bezierCurveTo(-0.5, 0.45, 0, 0.68, 0, 0.92);
  shape.bezierCurveTo(0, 0.68, 0.5, 0.45, 0.5, 0.1);
  shape.bezierCurveTo(0.5, -0.3, 0, -0.3, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  geo.center();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.setScalar(size);
  mesh.rotation.z = Math.PI;
  return mesh;
}

export class IslandScene {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.onNearbyZone = options.onNearbyZone || (() => {});
    this.onSelectZone = options.onSelectZone || (() => {});
    this.onHoverZone = options.onHoverZone || (() => {});
    this.onRideChange = options.onRideChange || (() => {});
    this.onBoatStateChange = options.onBoatStateChange || (() => {});
    this.onStoryStageComplete = options.onStoryStageComplete || (() => {});
    this.onBonfireScreenRect = options.onBonfireScreenRect || null;
    this.onGalleryAutoSpinChange = options.onGalleryAutoSpinChange || (() => {});
    this.onBonfireLeave = options.onBonfireLeave || (() => {});

    this.elapsed = 0;
    this.lastTimestamp = 0;
    this.rafId = null;
    this.isDisposed = false;

    // Input state
    this.keys = { w: false, a: false, s: false, d: false, up: false, down: false, left: false, right: false };
    this.joystick = { x: 0, y: 0 };

    // Raycasting
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-2, -2);
    this.pointerDownPos = { x: 0, y: 0 };
    this.hoveredZoneId = null;

    // Couple state
    this.coupleAction = 'idle'; // 'idle' | 'walk' | 'hug' | 'dance' | 'sit'
    this.isWalking = false;
    this.coupleYaw = 0; // facing +z toward camera on arrival
    this.coupleHearts = [];
    this.heartSpawnTimer = 0;

    // Story choreography & ride state
    this.zones = {};
    this.zoneHitMeshes = [];
    this.zoneRings = {};
    this.nearbyZoneId = null;
    this.activeRide = null; // null | 'cruise' | 'ferriswheel'
    this.cruiseAngle = Math.PI * 0.5;
    this.cameraGoal = null;
    this.mode = 'story'; // 'story' | 'freeroam'
    this.storyStage = null; // null | 'boat' | 'gallery' | 'bonfire' | 'dance' | 'wheel' | 'letter'
    this.storyPaused = false;
    this.boatArrivalProgress = 0; // 0..1 water arrival
    this.stepOffProgress = 0; // 0..1 stepping onto pier
    this.waypoints = [];
    this.onWaypointsDone = null;
    this.dancePartyBoost = false;
    this.bonfireMusicActive = false;
    this.coupleOnWheel = false;
    this.coupleOnBoat = false;
    this.inGalleryView = false;
    this.galleryAutoSpin = true;
    this.galleryRingSlowMo = true;
    this.gallerySpinAngle = 0;
    this.galleryCenter = new THREE.Vector3(-8.4, DECK_Y, -4.6);
    this.boatPhase = 'on_island'; // 'sailing_to_island' | 'docked' | 'stepping_off' | 'on_island'
    this.canGetOffBoat = false;
    this.isExitingCruise = false;
    this.cruiseExitProgress = 0;
    this.cruiseExitStartPos = new THREE.Vector3();
    this.cruiseJettyPos = new THREE.Vector3(0, DECK_Y + 0.04, 22.4);
    this.cruiseExitTargetPos = new THREE.Vector3(0, DECK_Y, 19.6);
    this.boatStartZ = 35.5;
    this.boatDockZ = 26.2;
    this.lastUserOrbitTime = -10;

    // Animated collections
    this.palmCrowns = [];
    this.lanternGlows = [];
    this.danceTiles = [];
    this.flames = [];
    this.eqBars = [];
    this.ferrisCabins = [];
    this.fireworks = [];
    this.nextFireworkTimer = 2.6;
    this.sharedTextures = new Set();

    // Scratch vectors to avoid GC churn
    this._vecA = new THREE.Vector3();
    this._vecB = new THREE.Vector3();
    this._vecC = new THREE.Vector3();
    this._camFwd = new THREE.Vector3();
    this._camRight = new THREE.Vector3();
    this._screenCorners = [
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ];
    this._headVec = new THREE.Vector3();
    this._screenRect = { left: 0, top: 0, width: 0, height: 0, visible: false };

    this.initRenderer();
    this.initScene();
    this.initControls();
    this.bindEvents();

    this.lastTimestamp = performance.now();
    this.animate(this.lastTimestamp);
  }

  trackTexture(tex) {
    if (tex) this.sharedTextures.add(tex);
    return tex;
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x161333, 0.0072);

    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 300);
    this.updateResponsiveCameraFov();
    this.camera.position.set(8.2, 6.8, 43.0);

    this.glowTex = this.trackTexture(createGlowTexture());
    this.pinkGlowTex = this.trackTexture(createGlowTexture('rgba(255,220,240,1)', 'rgba(255,95,175,0.45)'));
    this.cyanGlowTex = this.trackTexture(createGlowTexture('rgba(210,252,255,1)', 'rgba(72,219,251,0.42)'));
    this.woodTex = this.trackTexture(createWoodDeckTexture());

    this.buildSkyMoonAndStars();
    this.buildLights();
    this.buildOcean();
    this.buildIslandAndPier();
    this.buildWelcomeArch();
    this.buildPalmTrees();
    this.buildSkyBanner();
    this.buildInteractiveZones();
    this.buildCouple();
  }

  initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minPolarAngle = Math.PI * 0.08;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 48;
    this.controls.target.set(0, 3.2, 18.0);
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this.lastUserOrbitTime = this.elapsed;
      if (!this.activeRide) this.cameraGoal = null;
    });
  }

  buildSkyMoonAndStars() {
    // Twilight/night purple-blue gradient sky dome
    const skyGeo = new THREE.SphereGeometry(175, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color('#09071f') },
        uMid: { value: new THREE.Color('#1f1b4f') },
        uHorizon: { value: new THREE.Color('#5a3276') },
        uGlow: { value: new THREE.Color('#9c4c86') },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uGlow;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.32, h));
          col = mix(col, uTop, smoothstep(0.28, 0.85, h));
          float band = exp(-pow(h * 5.2, 2.0)) * 0.25;
          col += uGlow * band;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Glowing moon with soft halo
    const moonPos = new THREE.Vector3(-34, 42, -68);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(5.8, 28, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff8e7 })
    );
    moon.position.copy(moonPos);
    this.scene.add(moon);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xe6e0ff,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    moonHalo.position.copy(moonPos);
    moonHalo.scale.set(34, 34, 1);
    this.scene.add(moonHalo);

    // Twinkling starfield particles
    const starCount = 1100;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [new THREE.Color(0xffffff), new THREE.Color(0xdbeafe), new THREE.Color(0xfce7f3), new THREE.Color(0xfef3c7)];
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.88 + 0.1);
      const r = 110 + Math.random() * 48;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    this.starMat = new THREE.PointsMaterial({
      size: 0.85,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    this.scene.add(new THREE.Points(starGeo, this.starMat));
  }

  buildLights() {
    const hemi = new THREE.HemisphereLight(0x9ea8ff, 0x2b1d3d, 0.92);
    this.scene.add(hemi);

    const moonLight = new THREE.DirectionalLight(0xd9e4ff, 1.05);
    moonLight.position.set(-28, 36, -32);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
    moonLight.shadow.camera.near = 4;
    moonLight.shadow.camera.far = 95;
    const d = 28;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0005;
    this.scene.add(moonLight);

    // Subtle warm front fill so the couple & Welcome Arch pop beautifully
    const frontFill = new THREE.DirectionalLight(0xffcbe0, 0.55);
    frontFill.position.set(10, 14, 28);
    this.scene.add(frontFill);
  }

  buildOcean() {
    const geo = new THREE.PlaneGeometry(280, 280, 72, 72);
    geo.rotateX(-Math.PI / 2);

    this.oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0d2847,
      emissive: 0x0c1a38,
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.72,
      flatShading: true,
    });
    this.ocean = new THREE.Mesh(geo, this.oceanMat);
    this.ocean.receiveShadow = true;
    this.scene.add(this.ocean);

    // Subtle glowing moonlight reflection ring around island edge
    const foamGeo = new THREE.RingGeometry(ISLAND_RADIUS + 0.08, ISLAND_RADIUS + 0.52, 72);
    foamGeo.rotateX(-Math.PI / 2);
    this.foamMat = new THREE.MeshBasicMaterial({
      color: 0xa5b4fc,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    this.foamRing = new THREE.Mesh(foamGeo, this.foamMat);
    this.foamRing.position.y = 0.05;
    this.scene.add(this.foamRing);
  }

  buildIslandAndPier() {
    const deckMat = new THREE.MeshStandardMaterial({
      map: this.woodTex,
      roughness: 0.72,
      metalness: 0.08,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x3b2824,
      roughness: 0.85,
    });
    const stoneBaseMat = new THREE.MeshStandardMaterial({
      color: 0x2f2d47,
      roughness: 0.9,
      flatShading: true,
    });

    // Main circular wooden island platform
    const islandGeo = new THREE.CylinderGeometry(ISLAND_RADIUS, ISLAND_RADIUS + 0.6, DECK_Y + 0.45, 56);
    const island = new THREE.Mesh(islandGeo, deckMat);
    island.position.y = (DECK_Y - 0.45) / 2;
    island.receiveShadow = true;
    island.castShadow = true;
    this.scene.add(island);

    // Outer wooden rim ring
    const rim = new THREE.Mesh(new THREE.TorusGeometry(ISLAND_RADIUS - 0.08, 0.24, 10, 64), trimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = DECK_Y;
    this.scene.add(rim);

    // Subtle rocky base beneath the deck waterline
    const under = new THREE.Mesh(
      new THREE.CylinderGeometry(ISLAND_RADIUS + 0.4, ISLAND_RADIUS - 1.2, 2.2, 28),
      stoneBaseMat
    );
    under.position.y = -1.1;
    this.scene.add(under);

    // Front welcome pier extending southward (couple starting spot)
    const pierGeo = new THREE.BoxGeometry(5.8, DECK_Y + 0.35, 7.6);
    const pier = new THREE.Mesh(pierGeo, deckMat);
    pier.position.set(0, (DECK_Y - 0.35) / 2, 19.2);
    pier.receiveShadow = true;
    pier.castShadow = true;
    this.scene.add(pier);

    // North dock extending to the Midnight Cruise boat
    const dockGeo = new THREE.BoxGeometry(4.6, DECK_Y + 0.35, 6.2);
    const dock = new THREE.Mesh(dockGeo, deckMat);
    dock.position.set(0, (DECK_Y - 0.35) / 2, -18.2);
    dock.receiveShadow = true;
    dock.castShadow = true;
    this.scene.add(dock);

    // Warm glowing perimeter lanterns around the circular deck & front pier
    const postMat = new THREE.MeshStandardMaterial({ color: 0x3f2d2c, roughness: 0.85 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a1 });
    const lanternCount = 18;
    for (let i = 0; i < lanternCount; i++) {
      const a = (i / lanternCount) * Math.PI * 2;
      const lx = Math.sin(a) * (ISLAND_RADIUS - 0.55);
      const lz = Math.cos(a) * (ISLAND_RADIUS - 0.55);
      // Keep openings clear for the front pier and north cruise dock
      if (Math.abs(lx) < 3.4 && (lz > 12 || lz < -12)) continue;
      this.addLanternPost(lx, lz, postMat, bulbMat, i % 3 === 0);
    }

    // Pier side lantern posts
    for (const sx of [-2.55, 2.55]) {
      this.addLanternPost(sx, 18.8, postMat, bulbMat, false);
      this.addLanternPost(sx, 22.3, postMat, bulbMat, true);
    }
    // Cruise dock lantern posts
    for (const sx of [-1.95, 1.95]) {
      this.addLanternPost(sx, -17.5, postMat, bulbMat, false);
      this.addLanternPost(sx, -20.8, postMat, bulbMat, true);
    }

    // Subtle decorative fairy light strings wrapping segments of perimeter
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0xffd1a1, transparent: true, opacity: 0.55 });
    for (let i = 0; i < lanternCount; i++) {
      const a1 = (i / lanternCount) * Math.PI * 2;
      const a2 = ((i + 1) / lanternCount) * Math.PI * 2;
      const x1 = Math.sin(a1) * (ISLAND_RADIUS - 0.55);
      const z1 = Math.cos(a1) * (ISLAND_RADIUS - 0.55);
      const x2 = Math.sin(a2) * (ISLAND_RADIUS - 0.55);
      const z2 = Math.cos(a2) * (ISLAND_RADIUS - 0.55);
      if ((Math.abs(x1) < 3.6 && Math.abs(z1) > 12) || (Math.abs(x2) < 3.6 && Math.abs(z2) > 12)) continue;
      const mid = new THREE.Vector3((x1 + x2) / 2, DECK_Y + 1.15, (z1 + z2) / 2);
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x1, DECK_Y + 1.65, z1),
        mid,
        new THREE.Vector3(x2, DECK_Y + 1.65, z2)
      );
      this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.025, 4, false), ropeMat));
    }
  }

  addLanternPost(x, z, postMat, bulbMat, withPointLight = false) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.85, 8), postMat);
    post.position.set(x, DECK_Y + 0.92, z);
    post.castShadow = true;
    this.scene.add(post);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), bulbMat);
    bulb.position.set(x, DECK_Y + 1.98, z);
    this.scene.add(bulb);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.position.set(x, DECK_Y + 1.98, z);
    halo.scale.set(1.65, 1.65, 1);
    this.scene.add(halo);
    this.lanternGlows.push(halo);

    if (withPointLight) {
      const pt = new THREE.PointLight(0xffcb88, 1.35, 11);
      pt.position.set(x, DECK_Y + 2.1, z);
      this.scene.add(pt);
    }
  }

  buildWelcomeArch() {
    const group = new THREE.Group();
    group.position.set(0, DECK_Y, 16.5);
    this.scene.add(group);

    // Side pillars
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x3b2c54, roughness: 0.5, metalness: 0.3 });
    for (const sx of [-2.85, 2.85]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.4, 12), pillarMat);
      pillar.position.set(sx, 2.2, 0);
      pillar.castShadow = true;
      group.add(pillar);
    }

    // Glowing neon arch tube (pink-to-violet vibe)
    const archMat = new THREE.MeshBasicMaterial({ color: 0xff77c8 });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.11, 12, 40, Math.PI), archMat);
    arch.position.set(0, 4.3, 0);
    group.add(arch);

    const innerArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.58, 0.055, 8, 36, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    innerArch.position.set(0, 4.3, 0);
    group.add(innerArch);

    // Neon sign board displaying CONFIG.welcomeText
    const signTex = this.trackTexture(
      createNeonSignTexture(CONFIG.welcomeText, {
        width: 1120,
        height: 170,
        fontSize: 54,
        background: 'rgba(18, 12, 38, 0.72)',
        borderColor: '#ff7ac6',
        glowColor: '#ff5eb8',
        color: '#fff2fa',
      })
    );
    const signMat = new THREE.MeshBasicMaterial({
      map: signTex,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.05), signMat);
    sign.position.set(0, 5.2, 0.18);
    group.add(sign);

    const archLight = new THREE.PointLight(0xff77c8, 2.4, 14);
    archLight.position.set(0, 5.0, 0.8);
    group.add(archLight);
  }

  buildPalmTrees() {
    const spots = [
      { x: -12.8, z: 7.4, s: 1.08, r: 0.6 },
      { x: -13.6, z: -0.6, s: 0.96, r: -0.4 },
      { x: -11.8, z: -9.8, s: 1.12, r: 1.1 },
      { x: 12.6, z: 8.1, s: 1.02, r: 2.5 },
      { x: 13.7, z: 0.8, s: 0.95, r: 2.9 },
      { x: 12.2, z: -10.5, s: 1.1, r: -2.1 },
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a5743, roughness: 0.9, flatShading: true });
    const frondMat = new THREE.MeshStandardMaterial({
      color: 0x2f8564,
      emissive: 0x0e2f24,
      emissiveIntensity: 0.3,
      roughness: 0.78,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    const planterMat = new THREE.MeshStandardMaterial({ color: 0x3b2c40, roughness: 0.85 });

    spots.forEach((p) => {
      const group = new THREE.Group();
      group.position.set(p.x, DECK_Y, p.z);
      group.rotation.y = p.r;

      const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.45, 10), planterMat);
      planter.position.y = 0.22;
      group.add(planter);

      let cy = 0.35;
      let cx = 0;
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24 - i * 0.022, 0.27 - i * 0.022, 0.92, 7),
          trunkMat
        );
        const tilt = 0.055 * (i + 1);
        seg.position.set(cx, cy + 0.42, 0);
        seg.rotation.z = -tilt;
        seg.castShadow = true;
        group.add(seg);
        cy += 0.76;
        cx += Math.sin(tilt) * 0.72;
      }

      const crown = new THREE.Group();
      crown.position.set(cx, cy + 0.12, 0);
      for (let i = 0; i < 7; i++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.75, 4), frondMat);
        frond.scale.set(0.55, 1, 0.15);
        frond.rotation.x = Math.PI / 2 - 0.38;
        frond.position.z = 1.25;
        const pivot = new THREE.Group();
        pivot.rotation.y = (i / 7) * Math.PI * 2;
        pivot.rotation.x = 0.36;
        pivot.add(frond);
        crown.add(pivot);
      }
      group.add(crown);
      this.palmCrowns.push({ crown, phase: Math.random() * Math.PI * 2 });
      group.scale.setScalar(p.s);
      this.scene.add(group);
    });
  }

  buildSkyBanner() {
    const tex = this.trackTexture(
      createNeonSignTexture(CONFIG.skyGreeting, {
        width: 1400,
        height: 220,
        fontSize: 56,
        glowColor: '#ff70b8',
        color: '#fff6fb',
        blur: 32,
      })
    );
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.skyBanner = new THREE.Mesh(new THREE.PlaneGeometry(34, 5.4), mat);
    this.skyBanner.position.set(0, 21.5, -24);
    this.scene.add(this.skyBanner);
  }

  registerZone(zoneId, group, worldPos, ringRadius = 2.6, hitHeight = 1.8) {
    this.zones[zoneId] = { pos: worldPos.clone(), radius: ZONE_RADIUS[zoneId] || 4.5 };

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(ringRadius * 0.85, ringRadius, 44).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xffb3d9,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    ring.position.set(0, 0.06, 0);
    group.add(ring);
    this.zoneRings[zoneId] = ring;

    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(ringRadius, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(0, hitHeight, 0);
    hitMesh.userData.zoneId = zoneId;
    group.add(hitMesh);
    this.zoneHitMeshes.push(hitMesh);
  }

  buildInteractiveZones() {
    this.buildDanceFloor();
    this.buildLoveLetterPedestal();
    this.buildBonfireAndMusicSpot();
    this.buildLoveGallery();
    this.buildFerrisWheel();
    this.buildMidnightCruiseDock();
    this.buildHeartHugZone();
  }

  buildDanceFloor() {
    const pos = new THREE.Vector3(0, DECK_Y, 5.2);
    const group = new THREE.Group();
    group.position.copy(pos);
    this.scene.add(group);

    // Base raised trim
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.14, 6.8),
      new THREE.MeshStandardMaterial({ color: 0x1d1633, roughness: 0.4, metalness: 0.5 })
    );
    base.position.y = 0.05;
    base.receiveShadow = true;
    group.add(base);

    const tileGeo = new THREE.BoxGeometry(0.94, 0.08, 0.94);
    const cols = 6;
    const offset = (cols - 1) / 2;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xff6fb5,
          emissive: 0xff6fb5,
          emissiveIntensity: 0.85,
          roughness: 0.25,
        });
        const tile = new THREE.Mesh(tileGeo, mat);
        tile.position.set((c - offset) * 1.04, 0.12, (r - offset) * 1.04);
        group.add(tile);
        this.danceTiles.push({ mesh: tile, r, c });
      }
    }

    // Corner neon light totems
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x261f3d, roughness: 0.5 });
    for (const sx of [-3.35, 3.35]) {
      for (const sz of [-3.35, 3.35]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.2, 8), poleMat);
        pole.position.set(sx, 1.1, sz);
        group.add(pole);
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
        );
        cap.position.set(sx, 2.25, sz);
        group.add(cap);
      }
    }

    // Glowing neon arch framing the pulsing dance floor
    for (const sx of [-3.35, 3.35]) {
      const archPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.14, 3.8, 10),
        poleMat
      );
      archPillar.position.set(sx, 1.9, -3.35);
      group.add(archPillar);
    }
    const danceArchOuter = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.11, 10, 42, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xff6fb5 })
    );
    danceArchOuter.position.set(0, 3.7, -3.35);
    group.add(danceArchOuter);

    const danceArchInner = new THREE.Mesh(
      new THREE.TorusGeometry(3.08, 0.055, 8, 36, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    danceArchInner.position.set(0, 3.7, -3.35);
    group.add(danceArchInner);

    this.danceLight = new THREE.PointLight(0xff77c8, 1.9, 13);
    this.danceLight.position.set(0, 2.2, 0);
    group.add(this.danceLight);

    group.traverse((obj) => {
      if (obj.isMesh) obj.frustumCulled = false;
    });

    this.registerZone('dancefloor', group, pos, 3.75, 1.2);
  }

  buildHeartHugZone() {
    const pos = new THREE.Vector3(-4.8, DECK_Y, 10.6);
    const group = new THREE.Group();
    group.position.copy(pos);
    this.scene.add(group);

    // Glowing pink heart-shaped neon floor ring
    const heartPts = [];
    const segs = 48;
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.125;
      const hz = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.125;
      heartPts.push(new THREE.Vector3(hx, 0.08, hz));
    }
    const heartCurve = new THREE.CatmullRomCurve3(heartPts, true);
    const neonHeartRing = new THREE.Mesh(
      new THREE.TubeGeometry(heartCurve, 64, 0.09, 8, true),
      new THREE.MeshBasicMaterial({ color: 0xff5ca8 })
    );
    group.add(neonHeartRing);

    const glowPad = new THREE.Mesh(
      new THREE.CircleGeometry(2.15, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xff85c0,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    );
    glowPad.position.y = 0.04;
    group.add(glowPad);

    const floatingHeart = createHeartMesh(0xff5ca8, 0.42);
    floatingHeart.position.set(0, 2.8, 0);
    this.hugZoneHeart = floatingHeart;
    group.add(floatingHeart);

    const pt = new THREE.PointLight(0xff70b8, 2.1, 9);
    pt.position.set(0, 1.8, 0);
    group.add(pt);

    this.registerZone('heart', group, pos, 2.3, 1.5);
  }

  buildLoveLetterPedestal() {
    const pos = new THREE.Vector3(-7.4, DECK_Y, 6.2);
    const group = new THREE.Group();
    group.position.copy(pos);
    this.scene.add(group);

    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1e8f7, roughness: 0.35, metalness: 0.1 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.25, metalness: 0.8 });

    const step = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.22, 16), marbleMat);
    step.position.y = 0.11;
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.28, 16), marbleMat);
    col.position.y = 0.84;
    col.castShadow = true;
    group.add(col);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.48, 0.16, 16), goldMat);
    cap.position.y = 1.54;
    group.add(cap);

    // Floating glowing envelope with wax heart seal
    this.envelopeGroup = new THREE.Group();
    this.envelopeGroup.position.set(0, 2.38, 0);

    const env = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.82, 0.08),
      new THREE.MeshStandardMaterial({
        color: 0xfff5f8,
        emissive: 0xffb3d1,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      })
    );
    this.envelopeGroup.add(env);

    const flap = new THREE.Mesh(
      new THREE.ConeGeometry(0.84, 0.52, 4),
      new THREE.MeshStandardMaterial({ color: 0xfce7f3, emissive: 0xf472b6, emissiveIntensity: 0.3 })
    );
    flap.scale.set(1.0, 1, 0.1);
    flap.rotation.y = Math.PI / 4;
    flap.rotation.z = Math.PI;
    flap.position.set(0, 0.21, 0.06);
    this.envelopeGroup.add(flap);

    const seal = createHeartMesh(0xf43f5e, 0.24);
    seal.position.set(0, -0.02, 0.09);
    this.envelopeGroup.add(seal);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.pinkGlowTex,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.scale.set(2.8, 2.8, 1);
    this.envelopeGroup.add(halo);
    group.add(this.envelopeGroup);

    const pt = new THREE.PointLight(0xff8fab, 1.9, 10);
    pt.position.set(0, 2.5, 0);
    group.add(pt);

    this.registerZone('letter', group, pos, 2.2, 2.0);
  }

  buildBonfireAndMusicSpot() {
    const pos = new THREE.Vector3(7.6, DECK_Y, 5.6);
    const group = new THREE.Group();
    group.position.copy(pos);
    this.scene.add(group);

    // Stone ring
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c576e, roughness: 0.9, flatShading: true });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat);
      st.position.set(Math.cos(a) * 0.96, 0.16, Math.sin(a) * 0.96);
      st.scale.set(1.15, 0.65, 0.9);
      st.castShadow = true;
      group.add(st);
    }

    // Crossed logs
    const logMat = new THREE.MeshStandardMaterial({ color: 0x6b4736, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.2, 7), logMat);
      log.position.y = 0.25;
      log.rotation.z = Math.PI / 2 - 0.44;
      log.rotation.y = (i / 4) * Math.PI * 2;
      log.castShadow = true;
      group.add(log);
    }

    // Flickering flames
    const flameColors = [0xff5a36, 0xff9f1c, 0xffe66d];
    [
      { r: 0.46, h: 1.22, y: 0.64 },
      { r: 0.32, h: 0.96, y: 0.54 },
      { r: 0.19, h: 0.65, y: 0.44 },
    ].forEach((f, idx) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(f.r, f.h, 7),
        new THREE.MeshBasicMaterial({ color: flameColors[idx], transparent: true, opacity: 0.92 })
      );
      cone.position.y = f.y;
      group.add(cone);
      this.flames.push({ mesh: cone, baseY: f.y, phase: idx * 2.1 });
    });

    this.fireLight = new THREE.PointLight(0xff8c42, 2.8, 12);
    this.fireLight.position.set(0, 1.4, 0);
    group.add(this.fireLight);

    // Log benches
    for (const side of [-1, 1]) {
      const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.9, 9), logMat);
      bench.rotation.z = Math.PI / 2;
      bench.rotation.y = side === -1 ? 0.42 : -0.42;
      bench.position.set(side * 1.95, 0.28, 1.35);
      bench.castShadow = true;
      group.add(bench);
    }

    // Elevated cinema screen backdrop (sits well above seated couple's heads!)
    const screenFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.85, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x1b1433, roughness: 0.35, metalness: 0.5 })
    );
    screenFrame.position.set(0.65, 2.35, -2.15);
    screenFrame.rotation.y = -0.36;
    group.add(screenFrame);

    const screenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.96, 1.66),
      new THREE.MeshBasicMaterial({ color: 0x09070e })
    );
    screenGlow.position.set(0, 0, 0.09);
    screenFrame.add(screenGlow);
    this.bonfireScreenMesh = screenGlow;
    this.bonfireScreenHalfW = 2.96 / 2;
    this.bonfireScreenHalfH = 1.66 / 2;

    const barColors = [0xff6fb5, 0xc084fc, 0x7dd3fc, 0xfde68a, 0xfb7185, 0x67e8f9, 0xf472b6];
    for (let i = 0; i < 7; i++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.85, 0.04),
        new THREE.MeshBasicMaterial({ color: barColors[i] })
      );
      bar.position.set(-0.92 + i * 0.31, -0.32, 0.11);
      screenFrame.add(bar);
      this.eqBars.push({ mesh: bar, phase: i * 0.7 });
    }

    this.registerZone('bonfire', group, pos, 2.8, 1.2);
  }

  buildLoveGallery() {
    const pos = this.galleryCenter.clone();
    const domeR = 5.6;
    const wallH = 3.25;
    const floorTopY = 0.11;

    const group = new THREE.Group();
    group.position.copy(pos);
    // Orient doorway opening cleanly southeast toward the island center
    const doorRotY = 0.72;
    group.rotation.y = doorRotY;
    this.scene.add(group);

    // 1. Warm glowing circular interior floor + center rose-gold stand ring
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x3b2642,
      emissive: 0x26142e,
      emissiveIntensity: 0.42,
      roughness: 0.35,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(domeR - 0.05, domeR + 0.2, 0.22, 48),
      floorMat
    );
    floor.position.y = 0;
    floor.receiveShadow = true;
    group.add(floor);

    // Glowing center circle pedestal / stage (radius ~1.55) with pink & gold rims
    const stageHeight = 0.16;
    const stageRadius = 1.55;
    this.galleryStageTopY = floorTopY + stageHeight; // 0.27

    const stageMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(stageRadius, stageRadius + 0.12, stageHeight, 48),
      new THREE.MeshStandardMaterial({
        color: 0x4d2d57,
        emissive: 0x2e1538,
        emissiveIntensity: 0.55,
        roughness: 0.28,
        metalness: 0.35,
      })
    );
    stageMesh.position.y = floorTopY + stageHeight / 2;
    stageMesh.receiveShadow = true;
    group.add(stageMesh);

    const pinkRim = new THREE.Mesh(
      new THREE.TorusGeometry(stageRadius, 0.055, 10, 56).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xff77c8 })
    );
    pinkRim.position.y = this.galleryStageTopY + 0.01;
    group.add(pinkRim);

    const goldRim = new THREE.Mesh(
      new THREE.TorusGeometry(stageRadius - 0.18, 0.032, 8, 52).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    goldRim.position.y = this.galleryStageTopY + 0.015;
    group.add(goldRim);

    const floorGlow = new THREE.Mesh(
      new THREE.CircleGeometry(stageRadius + 0.95, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xff85c0,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    floorGlow.position.y = floorTopY + 0.02;
    group.add(floorGlow);

    // 2. Enclosed curved lower wall leaving a wide front entrance arch (centered at +Z / theta = 0)
    const doorGap = 0.68; // ~3.8m wide opening
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x342145,
      emissive: 0x21112e,
      emissiveIntensity: 0.32,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(
        domeR - 0.08,
        domeR - 0.08,
        wallH,
        56,
        1,
        true,
        doorGap / 2,
        Math.PI * 2 - doorGap
      ),
      wallMat
    );
    wall.position.y = floorTopY + wallH / 2;
    group.add(wall);

    // Wide front entrance arch + flanking warm glowing pillars
    const archTrimMat = new THREE.MeshStandardMaterial({
      color: 0xffd6e7,
      emissive: 0xff77c8,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const archX = Math.sin(doorGap / 2) * (domeR - 0.08);
    const archZ = Math.cos(doorGap / 2) * (domeR - 0.08);
    for (const sx of [-1, 1]) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.2, wallH + 0.2, 12),
        archTrimMat
      );
      pillar.position.set(sx * archX, floorTopY + (wallH + 0.2) / 2, archZ);
      group.add(pillar);

      const sconce = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffe6a8 })
      );
      sconce.position.set(sx * archX, floorTopY + 2.4, archZ + 0.22);
      group.add(sconce);
    }

    const frontArch = new THREE.Mesh(
      new THREE.TorusGeometry(archX, 0.14, 10, 36, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xff8ad0 })
    );
    frontArch.position.set(0, floorTopY + wallH - 0.08, archZ);
    group.add(frontArch);

    // 3. Soft dome ceiling with fairy lights & central chandelier glow
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0x4b2b59,
      emissive: 0x2b1538,
      emissiveIntensity: 0.48,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(domeR, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
      domeMat
    );
    dome.position.y = floorTopY + wallH;
    group.add(dome);

    // Warm fairy light bulbs dotting inner dome ceiling
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe7ad });
    const fairyRings = [
      { elev: 0.28, count: 18 },
      { elev: 0.62, count: 14 },
      { elev: 0.96, count: 8 },
    ];
    fairyRings.forEach(({ elev, count }) => {
      const rRing = Math.cos(elev) * (domeR - 0.28);
      const yRing = floorTopY + wallH + Math.sin(elev) * (domeR - 0.28);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), bulbMat);
        bulb.position.set(Math.cos(a) * rRing, yRing, Math.sin(a) * rRing);
        group.add(bulb);
      }
    });

    // Central chandelier glow hanging inside the dome
    const chandY = floorTopY + wallH + 1.55;
    const chandChain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 3.8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd6e7 })
    );
    chandChain.position.set(0, chandY + 1.9, 0);
    group.add(chandChain);

    const chandRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.06, 10, 28).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffe19c })
    );
    chandRing.position.y = chandY;
    group.add(chandRing);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bulbMat);
      drop.position.set(Math.cos(a) * 0.95, chandY - 0.12, Math.sin(a) * 0.95);
      group.add(drop);
    }

    const domeLight = new THREE.PointLight(0xffe1be, 3.2, 16);
    domeLight.position.set(0, chandY - 0.3, 0);
    group.add(domeLight);

    // Exterior crown heart floating above the dome roof
    const heart = createHeartMesh(0xff7aa8, 0.54);
    heart.position.set(0, floorTopY + wallH + domeR + 0.65, 0);
    this.galleryHeart = heart;
    group.add(heart);

    // 4. 360-degree inner photo ring: 12 dedicated photoGroups facing strictly inward
    const loader = new THREE.TextureLoader();
    const galleryPhotos = CONFIG.galleryPhotos || [];
    const totalFrames = 12;
    const frameRadius = 3.05;
    const frameY = 1.85;
    const borderMat = new THREE.MeshStandardMaterial({
      color: 0xffd1e0,
      emissive: 0xff80b5,
      emissiveIntensity: 0.42,
      roughness: 0.3,
    });
    const spotBarMat = new THREE.MeshBasicMaterial({ color: 0xffe6a8 });

    const fallbackPalettes = [
      ['#2e1f47', '#8b4162', '#f48c72'],
      ['#172554', '#3730a3', '#8b5cf6'],
      ['#3b1d4a', '#9d174d', '#ec4899'],
      ['#0f172a', '#2e2954', '#5b4b8a'],
    ];

    for (let i = 0; i < totalFrames; i++) {
      const a = (i / totalFrames) * Math.PI * 2;
      const photo = galleryPhotos.length > 0 ? galleryPhotos[i % galleryPhotos.length] : null;
      const label = photo?.title || `Memory ${String(i + 1).padStart(2, '0')}`;

      const fallbackTex = this.trackTexture(
        createGalleryFrameTexture(label, fallbackPalettes[i % fallbackPalettes.length])
      );
      const artMat = new THREE.MeshBasicMaterial({
        map: fallbackTex,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });

      if (photo?.imageUrl) {
        loader.load(
          photo.imageUrl,
          (loadedTex) => {
            loadedTex.colorSpace = THREE.SRGBColorSpace;
            this.trackTexture(loadedTex);
            artMat.map = loadedTex;
            artMat.needsUpdate = true;
          },
          undefined,
          (err) => {
            console.warn(`[GalleryDome] Failed to load photo: ${photo.imageUrl}`, err);
          }
        );
      }

      // Dedicated photoGroup for each of the 12 slots (clear of walls & pillars)
      const photoGroup = new THREE.Group();
      photoGroup.position.set(Math.sin(a) * frameRadius, frameY, Math.cos(a) * frameRadius);
      // Local rotation so +Z art & caption face strictly inward toward the dome center
      photoGroup.rotation.y = a + Math.PI;

      // Backing frame behind the photo plane
      const backing = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 1.08, 0.06),
        borderMat
      );
      photoGroup.add(backing);

      // Clear z-separation (0.08) prevents any z-fighting
      const art = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.92), artMat);
      art.position.z = 0.08;
      photoGroup.add(art);

      // Warm mini spotlight bar above each frame
      const spotBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.12), spotBarMat);
      spotBar.position.set(0, 0.62, 0.14);
      photoGroup.add(spotBar);

      // Subtle floating caption bar underneath each frame
      const capTex = this.trackTexture(
        createNeonSignTexture(label, {
          width: 512,
          height: 68,
          fontSize: 28,
          color: '#fff1f7',
          glowColor: '#ff70b8',
          blur: 14,
        })
      );
      const caption = new THREE.Mesh(
        new THREE.PlaneGeometry(1.36, 0.2),
        new THREE.MeshBasicMaterial({
          map: capTex,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      caption.position.set(0, -0.68, 0.09);
      photoGroup.add(caption);

      group.add(photoGroup);
    }

    // 5. Outer slow-motion orbiting round photo carousel ring (clear of inner 3.05 ring & dome wall)
    this.galleryPhotoRing = new THREE.Group();
    const ringRadius = 4.65;
    const ringHeight = floorTopY + 2.15;
    this.galleryPhotoRing.position.y = ringHeight;

    // Subtle floating gold rail holding the orbiting photo ring
    const ringRailTop = new THREE.Mesh(
      new THREE.TorusGeometry(ringRadius, 0.028, 8, 64).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xffd6a5,
        transparent: true,
        opacity: 0.55,
      })
    );
    ringRailTop.position.y = 0.66;
    this.galleryPhotoRing.add(ringRailTop);

    const ringRailBottom = new THREE.Mesh(
      new THREE.TorusGeometry(ringRadius, 0.028, 8, 64).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xff99cc,
        transparent: true,
        opacity: 0.5,
      })
    );
    ringRailBottom.position.y = -0.66;
    this.galleryPhotoRing.add(ringRailBottom);

    const ringCount = 10;
    const ringBorderMat = new THREE.MeshStandardMaterial({
      color: 0xffe4ec,
      emissive: 0xff85b8,
      emissiveIntensity: 0.5,
      roughness: 0.25,
    });
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      const photo = galleryPhotos.length > 0 ? galleryPhotos[i % galleryPhotos.length] : null;
      const label = photo?.title || `Memory ${String(i + 1).padStart(2, '0')}`;

      const fallbackTex = this.trackTexture(
        createGalleryFrameTexture(label, fallbackPalettes[(i + 1) % fallbackPalettes.length])
      );
      const artMat = new THREE.MeshBasicMaterial({
        map: fallbackTex,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      if (photo?.imageUrl) {
        loader.load(
          photo.imageUrl,
          (loadedTex) => {
            loadedTex.colorSpace = THREE.SRGBColorSpace;
            this.trackTexture(loadedTex);
            artMat.map = loadedTex;
            artMat.needsUpdate = true;
          },
          undefined,
          (err) => {
            console.warn(`[GalleryDome] Failed to load ring photo: ${photo.imageUrl}`, err);
          }
        );
      }

      const card = new THREE.Group();
      card.position.set(Math.sin(a) * ringRadius, 0, Math.cos(a) * ringRadius);
      // Local rotation so +Z art faces strictly inward toward the center circle pedestal
      card.rotation.y = a + Math.PI;

      const frameBacking = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.06, 0.06), ringBorderMat);
      card.add(frameBacking);

      const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.9), artMat);
      artPlane.position.z = 0.08;
      card.add(artPlane);

      this.galleryPhotoRing.add(card);
    }
    group.add(this.galleryPhotoRing);

    // Ensure every gallery mesh stays rendered while orbiting 360° inside
    group.traverse((obj) => {
      if (obj.isMesh) obj.frustumCulled = false;
    });

    this.registerZone('gallery', group, pos, 5.2, 2.4);
  }

  buildFerrisWheel() {
    const pos = new THREE.Vector3(8.8, DECK_Y, -5.8);
    const group = new THREE.Group();
    group.position.copy(pos);
    group.rotation.y = -0.58;
    this.scene.add(group);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.28 });
    const wheelCenterY = 7.4;
    const wheelR = 5.4;

    // A-frame support legs
    for (const sz of [-1.25, 1.25]) {
      for (const sx of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 8.6, 10), metalMat);
        leg.position.set(sx * 1.95, 3.9, sz);
        leg.rotation.z = sx * 0.44;
        leg.castShadow = true;
        group.add(leg);
      }
    }

    // Rotating wheel pivot
    this.ferrisWheelPivot = new THREE.Group();
    this.ferrisWheelPivot.position.set(0, wheelCenterY, 0);
    group.add(this.ferrisWheelPivot);

    // Double neon glowing rims
    const rimColors = [0xff6fb5, 0x7dd3fc];
    for (let side = 0; side < 2; side++) {
      const zOff = side === 0 ? -0.95 : 0.95;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(wheelR, 0.14, 12, 56),
        new THREE.MeshBasicMaterial({ color: rimColors[side] })
      );
      rim.position.z = zOff;
      this.ferrisWheelPivot.add(rim);

      const innerRim = new THREE.Mesh(
        new THREE.TorusGeometry(wheelR * 0.62, 0.06, 8, 40),
        new THREE.MeshBasicMaterial({ color: 0xfde68a })
      );
      innerRim.position.z = zOff;
      this.ferrisWheelPivot.add(innerRim);
    }

    // Glowing hub
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 2.5, 16),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9f1c, emissiveIntensity: 0.4 })
    );
    hub.rotation.x = Math.PI / 2;
    this.ferrisWheelPivot.add(hub);

    // 8 spokes + upright passenger cabins
    const cabinColors = [0xf43f5e, 0xa855f7, 0x38bdf8, 0xfbbf24];
    const cabinCount = 8;
    for (let i = 0; i < cabinCount; i++) {
      const a = (i / cabinCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, wheelR * 2, 6), metalMat);
      spoke.rotation.z = a;
      this.ferrisWheelPivot.add(spoke);

      const cabinPivot = new THREE.Group();
      cabinPivot.position.set(Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0);

      const cabinBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 1.05, 1.38),
        new THREE.MeshStandardMaterial({
          color: cabinColors[i % cabinColors.length],
          emissive: cabinColors[i % cabinColors.length],
          emissiveIntensity: 0.32,
          roughness: 0.35,
        })
      );
      cabinBody.position.y = -0.7;
      cabinPivot.add(cabinBody);

      const win = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 0.45, 0.92),
        new THREE.MeshBasicMaterial({ color: 0xfff3d1 })
      );
      win.position.y = -0.58;
      cabinPivot.add(win);

      this.ferrisWheelPivot.add(cabinPivot);
      this.ferrisCabins.push(cabinPivot);
    }

    const wheelLight = new THREE.PointLight(0xa78bfa, 2.4, 22);
    wheelLight.position.set(0, wheelCenterY, 2.5);
    group.add(wheelLight);

    this.registerZone('ferriswheel', group, pos, 4.2, 4.5);
  }

  buildMidnightCruiseDock() {
    const dockPos = new THREE.Vector3(0, DECK_Y, -16.8);
    const group = new THREE.Group();
    group.position.copy(dockPos);
    this.scene.add(group);

    this.cruiseBoat = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xf8f4fc, roughness: 0.4 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x7c5240, roughness: 0.75 });
    const benchMat = new THREE.MeshStandardMaterial({ color: 0xffd6e7, roughness: 0.65 });

    // Simple open hull (no tall cabin or side walls blocking view)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.72, 6.4), hullMat);
    hull.position.y = 0.36;
    this.cruiseBoat.add(hull);

    // Flat deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 6.0), deckMat);
    deck.position.y = 0.74;
    this.boatDeckTopY = 0.8;
    this.cruiseBoat.add(deck);

    // Single wide bench in the center
    const seatBench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.25, 1.3), benchMat);
    seatBench.position.set(0, this.boatDeckTopY + 0.12, 0);
    this.cruiseBoat.add(seatBench);

    // Warm light straight on the couple
    const boatLight = new THREE.PointLight(0xffe8c2, 3.2, 14);
    boatLight.position.set(0, 3.2, 0);
    this.cruiseBoat.add(boatLight);

    this.cruiseBoat.position.set(0, 0.1, this.boatStartZ);
    this.scene.add(this.cruiseBoat);

    this.registerZone('cruise', group, dockPos, 3.0, 1.4);
  }

  loadOptionalTexture(url, onLoad) {
    if (!url || typeof fetch !== 'function') return;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || ct.includes('text/html')) return;
        if (this.isDisposed) return;
        const loader = new THREE.TextureLoader();
        loader.load(
          url,
          (tex) => {
            if (this.isDisposed) {
              tex.dispose();
              return;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            this.trackTexture(tex);
            onLoad(tex);
          },
          undefined,
          () => {
            // Keep procedural fallback silently if image fails
          }
        );
      })
      .catch(() => {
        // Keep procedural fallback silently
      });
  }

  loadOptionalCharacterModel(url, character, targetHeight) {
    if (!url || !character || typeof fetch !== 'function') return;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || ct.includes('text/html')) return;
        if (this.isDisposed) return;
        const gltfLoader = new GLTFLoader();
        gltfLoader.load(
          url,
          (gltf) => {
            if (this.isDisposed || !gltf?.scene) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            if (size.y > 0.001) {
              const s = targetHeight / size.y;
              model.scale.setScalar(s);
            }
            const scaledBox = new THREE.Box3().setFromObject(model);
            const center = new THREE.Vector3();
            scaledBox.getCenter(center);
            model.position.x -= center.x;
            model.position.z -= center.z;
            model.position.y -= scaledBox.min.y;
            model.traverse((obj) => {
              if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
                obj.frustumCulled = false;
              }
            });
            character.bodyPivot.add(model);
            if (character.proceduralGroup) character.proceduralGroup.visible = false;
            character.customModel = model;
            this.ensureCharactersVisible();
          },
          undefined,
          () => {
            // Safe fallback to procedural 3D rig
          }
        );
      })
      .catch(() => {
        // Safe fallback to procedural 3D rig
      });
  }

  createCharacter({ skin, hair, outfit, pants, isSakshi, portraitUrl, dressTextureUrl }) {
    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.68 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: isSakshi ? 0xf5d0dc : 0x1e1e24, roughness: 0.55 });
    const outfitMat = isSakshi
      ? new THREE.MeshStandardMaterial({
          map: this.trackTexture(createFloralDressTexture()),
          roughness: 0.58,
          metalness: 0.02,
        })
      : new THREE.MeshStandardMaterial({ color: outfit, roughness: 0.68, metalness: 0.05 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.72 });

    // Optionally apply floral fabric photo onto Sakshi's dress mesh
    if (isSakshi && dressTextureUrl) {
      this.loadOptionalTexture(dressTextureUrl, (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        outfitMat.map = tex;
        outfitMat.needsUpdate = true;
      });
    }

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Container for procedural geometry (hidden cleanly if an optional .glb model loads)
    const proceduralGroup = new THREE.Group();
    bodyPivot.add(proceduralGroup);

    // Legs & shoes
    const legGeo = new THREE.CylinderGeometry(0.105, 0.088, 0.62, 12);
    const shoeGeo = new THREE.SphereGeometry(0.095, 10, 8);
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.14, 0.62, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, isSakshi ? skinMat : pantsMat);
    leftLegMesh.position.y = -0.31;
    leftLegMesh.castShadow = true;
    const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
    leftShoe.scale.set(0.95, 0.55, 1.38);
    leftShoe.position.set(0, -0.59, 0.04);
    leftLeg.add(leftLegMesh, leftShoe);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.14, 0.62, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, isSakshi ? skinMat : pantsMat);
    rightLegMesh.position.y = -0.31;
    rightLegMesh.castShadow = true;
    const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rightShoe.scale.set(0.95, 0.55, 1.38);
    rightShoe.position.set(0, -0.59, 0.04);
    rightLeg.add(rightLegMesh, rightShoe);
    proceduralGroup.add(leftLeg, rightLeg);

    // Torso / Dress
    if (isSakshi) {
      // Fitted pink floral bodice + flared A-line skirt
      const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.42, 14), outfitMat);
      bodice.position.y = 1.15;
      bodice.castShadow = true;
      proceduralGroup.add(bodice);

      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.44, 0.64, 18), outfitMat);
      skirt.position.y = 0.66;
      skirt.castShadow = true;
      proceduralGroup.add(skirt);

      // Soft pink off-shoulder strap & tiny ruffled bow detail matching the reference photo
      const strapMat = new THREE.MeshStandardMaterial({ color: 0xf4a8c4, roughness: 0.5 });
      const leftStrap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.22), strapMat);
      leftStrap.position.set(-0.14, 1.36, 0);
      leftStrap.rotation.z = -0.22;
      proceduralGroup.add(leftStrap);

      const rightOffStrap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.2), strapMat);
      rightOffStrap.position.set(0.25, 1.24, 0);
      rightOffStrap.rotation.z = -0.35;
      proceduralGroup.add(rightOffStrap);
    } else {
      // Dark charcoal mandarin-collar button-down shirt
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.24, 0.78, 14), outfitMat);
      torso.position.y = 1.0;
      torso.castShadow = true;
      proceduralGroup.add(torso);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.165, 0.085, 14),
        outfitMat
      );
      collar.position.y = 1.4;
      proceduralGroup.add(collar);

      // Subtle placket buttons & chest pocket
      const btnMat = new THREE.MeshStandardMaterial({ color: 0x0f0f12, roughness: 0.4 });
      for (const by of [1.26, 1.11, 0.96, 0.81]) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), btnMat);
        btn.position.set(0, by, 0.262);
        proceduralGroup.add(btn);
      }
      const pocket = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.12, 0.015),
        new THREE.MeshStandardMaterial({ color: 0x1e1e22, roughness: 0.72 })
      );
      pocket.position.set(0.12, 1.14, 0.252);
      proceduralGroup.add(pocket);
    }

    // Head
    const head = new THREE.Group();
    head.position.set(0, 1.66, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), skinMat);
    skull.castShadow = true;
    head.add(skull);

    // Front face decal mapped with photo portrait (or expressive matching canvas fallback)
    const faceFallbackTex = this.trackTexture(createPortraitFaceFallbackTexture(isSakshi));
    const faceDecalMat = new THREE.MeshBasicMaterial({
      map: faceFallbackTex,
      transparent: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const facePatch = new THREE.Mesh(
      new THREE.CircleGeometry(0.245, 28),
      faceDecalMat
    );
    facePatch.position.set(0, -0.01, 0.228);
    // Concentric spherical cap hugging the front face (r=0.326 vs skull r=0.32) with zero clipping or z-fighting
    const fpPos = facePatch.geometry.attributes.position;
    for (let i = 0; i < fpPos.count; i++) {
      const vx = fpPos.getX(i);
      const vy = fpPos.getY(i);
      const rSq = Math.min(0.068, vx * vx + vy * vy);
      fpPos.setZ(i, Math.sqrt(Math.max(0.001, 0.1063 - rSq)) - 0.228);
    }
    fpPos.needsUpdate = true;
    facePatch.geometry.computeVertexNormals();
    head.add(facePatch);

    if (portraitUrl) {
      this.loadOptionalTexture(portraitUrl, (tex) => {
        faceDecalMat.map = tex;
        faceDecalMat.needsUpdate = true;
      });
    }

    // Ears (with tiny pearl stud earrings on Sakshi!)
    const earGeo = new THREE.SphereGeometry(0.055, 8, 8);
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.scale.set(0.65, 1.0, 0.85);
      ear.position.set(sx * 0.305, -0.02, 0.0);
      head.add(ear);
      if (isSakshi) {
        const earring = new THREE.Mesh(
          new THREE.SphereGeometry(0.022, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xfff7fa, roughness: 0.2, metalness: 0.25 })
        );
        earring.position.set(sx * 0.325, -0.07, 0.03);
        head.add(earring);
      }
    }

    // Hair styling matching reference photo
    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairTop.position.set(0, 0.045, -0.02);
    head.add(hairTop);

    if (isSakshi) {
      // Long wavy dark hair flowing down her back & softly framing both shoulders
      const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.39, 0.78, 16), hairMat);
      backHair.position.set(0, -0.26, -0.11);
      head.add(backHair);

      for (const sx of [-1, 1]) {
        const sideWave = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.62, 10), hairMat);
        sideWave.position.set(sx * 0.27, -0.24, -0.02);
        sideWave.rotation.z = sx * 0.12;
        head.add(sideWave);
      }
    } else {
      // Stylish swept-back dark hair quiff for Prathamesh
      const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), hairMat);
      quiff.scale.set(1.22, 0.52, 0.92);
      quiff.position.set(0.03, 0.31, 0.09);
      quiff.rotation.z = -0.14;
      head.add(quiff);

      const backFade = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.32, 14), hairMat);
      backFade.position.set(0, 0.02, -0.07);
      head.add(backFade);

      // Thin silver metallic rectangular glasses matching reference photo!
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        metalness: 0.85,
        roughness: 0.22,
      });
      const lensMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.16,
        roughness: 0.1,
      });
      for (const sx of [-0.112, 0.112]) {
        // Hollow thin metallic frame built from top/bottom/left/right bars + subtle lens
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.088), lensMat);
        lens.position.set(sx, 0.03, 0.335);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.014), frameMat);
        topBar.position.set(sx, 0.08, 0.336);
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.014), frameMat);
        botBar.position.set(sx, -0.02, 0.336);
        const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.014), frameMat);
        leftBar.position.set(sx - 0.08, 0.03, 0.336);
        const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.014), frameMat);
        rightBar.position.set(sx + 0.08, 0.03, 0.336);
        head.add(topBar, botBar, leftBar, rightBar, lens);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.013, 0.013), frameMat);
      bridge.position.set(0, 0.045, 0.336);
      head.add(bridge);
      for (const sx of [-1, 1]) {
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.28), frameMat);
        temple.position.set(sx * 0.195, 0.045, 0.2);
        head.add(temple);
      }

      // Subtle 3D jawline beard rim to complement the portrait texture
      const jawBeard = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.024, 6, 18, Math.PI * 0.92),
        new THREE.MeshStandardMaterial({ color: 0x261c19, roughness: 0.9 })
      );
      jawBeard.position.set(0, -0.15, 0.21);
      jawBeard.rotation.set(0.42, 0, Math.PI * 1.04);
      head.add(jawBeard);
    }

    proceduralGroup.add(head);

    // Arms (Sakshi bare arms; Prathamesh dark rolled-sleeve upper arms + warm forearms)
    const upperArmGeo = new THREE.CylinderGeometry(0.072, 0.064, 0.28, 10);
    const forearmGeo = new THREE.CylinderGeometry(0.062, 0.052, 0.3, 10);
    const handGeo = new THREE.SphereGeometry(0.058, 8, 8);

    const buildArm = (sx) => {
      const arm = new THREE.Group();
      arm.position.set(sx * (isSakshi ? 0.29 : 0.34), isSakshi ? 1.28 : 1.29, 0);
      const upper = new THREE.Mesh(upperArmGeo, isSakshi ? skinMat : outfitMat);
      upper.position.y = -0.14;
      const lower = new THREE.Mesh(forearmGeo, skinMat);
      lower.position.y = -0.4;
      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.y = -0.56;
      arm.add(upper, lower, hand);
      return arm;
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    proceduralGroup.add(leftArm, rightArm);

    return { root, bodyPivot, proceduralGroup, head, leftLeg, rightLeg, leftArm, rightArm };
  }

  buildCouple() {
    this.coupleGroup = new THREE.Group();
    this.coupleGroup.position.set(0, 1.08, this.boatStartZ - 1.5);
    this.coupleGroup.rotation.y = Math.PI; // facing forward toward the glowing island
    this.coupleYaw = Math.PI;
    this.scene.add(this.coupleGroup);
    this.coupleOnBoat = true;

    this.sakshi = this.createCharacter({
      skin: 0xfce2d0,
      hair: 0x1f1618,
      outfit: 0xf9a8d4,
      pants: 0xfce2d0,
      isSakshi: true,
      portraitUrl: '/assets/sakshi-portrait.jpg',
      dressTextureUrl: '/assets/sakshi-floral.jpg',
    });
    this.sakshi.root.position.set(-0.42, 0, 0);
    this.sakshi.root.scale.setScalar(0.95);

    this.prathamesh = this.createCharacter({
      skin: 0xf7d9c4,
      hair: 0x1b171b,
      outfit: 0x262629,
      pants: 0x1c1e24,
      isSakshi: false,
      portraitUrl: '/assets/prathamesh-portrait.jpg',
    });
    this.prathamesh.root.position.set(0.42, 0, 0);
    this.prathamesh.root.scale.setScalar(1.03);

    this.coupleGroup.add(this.sakshi.root, this.prathamesh.root);
    this.ensureCharactersVisible();

    // Optional external GLTF character models (falls back silently to the photo-textured procedural rig)
    this.loadOptionalCharacterModel('/assets/sakshi.glb', this.sakshi, 1.82);
    this.loadOptionalCharacterModel('/assets/prathamesh.glb', this.prathamesh, 1.96);

    // Subtle glowing ring under their feet while holding hands
    const glowDisc = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.02, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xff99cc,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      })
    );
    glowDisc.position.y = 0.04;
    this.coupleGroup.add(glowDisc);
  }

  triggerGrandFinale() {
    this.triggerFireworks(6);
    setTimeout(() => {
      if (!this.isDisposed) this.triggerFireworks(6);
    }, 850);
    setTimeout(() => {
      if (!this.isDisposed) this.triggerFireworks(5);
    }, 1750);
  }

  ensureCharactersVisible() {
    if (!this.coupleGroup) return;
    this.coupleGroup.visible = true;
    this.coupleGroup.traverse((obj) => {
      obj.visible = true;
      if (obj.isMesh) {
        obj.frustumCulled = false;
      }
    });
  }

  emitBoatState() {
    this.onBoatStateChange({
      boatPhase: this.boatPhase,
      canGetOffBoat: this.canGetOffBoat,
    });
  }

  lockBoatCamera(dt, instant = false) {
    if (!this.cruiseBoat) return;
    this.cameraGoal = null;
    this.controls.enabled = false;
    this._vecA
      .set(4.6, 4.6, 6.2)
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP, this.cruiseBoat.rotation.y);
    this._vecB.copy(this.cruiseBoat.position).add(this._vecA);
    this._vecC.set(
      this.cruiseBoat.position.x,
      this.cruiseBoat.position.y + 1.45,
      this.cruiseBoat.position.z
    );
    if (instant) {
      this.camera.position.copy(this._vecB);
      this.controls.target.copy(this._vecC);
    } else {
      const k = Math.min(1, dt * 4.2);
      this.camera.position.lerp(this._vecB, k);
      this.controls.target.lerp(this._vecC, k);
    }
    this.controls.update();
  }

  attachCoupleToBoat() {
    if (!this.cruiseBoat || !this.coupleGroup) return;
    this.cruiseBoat.add(this.coupleGroup); // direct child of boat (no world-matrix drift)
    this.coupleGroup.scale.setScalar(1.15);
    this.coupleGroup.position.set(0, this.boatDeckTopY + 0.58, 0);
    this.coupleGroup.rotation.set(0, Math.PI, 0);
    this.coupleYaw = Math.PI;
    this.coupleAction = 'sit';
    this.coupleOnBoat = true;
    this.ensureCharactersVisible();
  }

  detachCoupleFromBoat() {
    if (!this.coupleOnBoat || !this.coupleGroup) return;
    this.scene.attach(this.coupleGroup);
    this.coupleGroup.scale.setScalar(1);
    this.coupleOnBoat = false;
    this.ensureCharactersVisible();
  }

  setBonfireMusicActive(active) {
    this.bonfireMusicActive = Boolean(active);
    this.eqBars.forEach((b) => {
      b.mesh.visible = !this.bonfireMusicActive;
    });
    // Keep 3D black screen mesh non-opaque while iframe plays directly over it
    if (this.bonfireScreenMesh?.material) {
      this.bonfireScreenMesh.material.transparent = true;
      this.bonfireScreenMesh.material.opacity = this.bonfireMusicActive ? 0.15 : 1;
    }
    if (this.onBonfireScreenRect) {
      if (this.bonfireMusicActive) {
        this.onBonfireScreenRect(this.getBonfireScreenRect());
      } else {
        this._screenRect.visible = false;
        this.onBonfireScreenRect(this._screenRect);
      }
    }
  }

  exitBonfire() {
    if (!this.bonfireMusicActive) return;
    this.bonfireMusicActive = false;
    this.eqBars.forEach((b) => {
      b.mesh.visible = true;
    });
    if (this.bonfireScreenMesh?.material) {
      this.bonfireScreenMesh.material.transparent = false;
      this.bonfireScreenMesh.material.opacity = 1;
    }
    if (this.onBonfireScreenRect) {
      this._screenRect.visible = false;
      this.onBonfireScreenRect(this._screenRect);
    }
    this.onBonfireLeave();
  }

  // Public API: Guided Story Mode & Controls
  setMode(mode) {
    this.mode = mode === 'freeroam' ? 'freeroam' : 'story';
    if (this.mode === 'freeroam') {
      this.exitBonfire();
      this.storyPaused = false;
      this.waypoints = [];
      this.onWaypointsDone = null;
      this.dancePartyBoost = false;
      if (this.coupleOnBoat) {
        this.coupleOnBoat = false;
        this.coupleGroup.position.set(0, DECK_Y, 19.6);
        this.coupleGroup.rotation.y = Math.PI;
        this.coupleYaw = Math.PI;
        this.cruiseBoat.position.set(0, 0.1, this.boatDockZ);
      }
      if (this.coupleOnWheel) {
        this.detachCoupleFromWheel();
      }
      this.activeRide = null;
      this.onRideChange(null);
      this.resetCamera();
    }
  }

  setStoryPaused(paused) {
    this.storyPaused = Boolean(paused);
  }

  setDanceParty(enabled) {
    this.dancePartyBoost = Boolean(enabled);
  }

  projectScreenMesh(mesh, hw, hh, out) {
    if (!mesh || !this.camera || !this.canvas) {
      out.visible = false;
      return out;
    }

    mesh.updateWorldMatrix(true, false);
    this.camera.updateMatrixWorld();

    const c = this._screenCorners;
    c[0].set(-hw, hh, 0);
    c[1].set(hw, hh, 0);
    c[2].set(hw, -hh, 0);
    c[3].set(-hw, -hh, 0);

    const rect = this.canvas.getBoundingClientRect();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (let i = 0; i < 4; i++) {
      c[i].applyMatrix4(mesh.matrixWorld).project(this.camera);
      if (c[i].z < -1 || c[i].z > 1) {
        out.visible = false;
        return out;
      }
      const sx = rect.left + (c[i].x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-c[i].y * 0.5 + 0.5) * rect.height;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }

    const width = maxX - minX;
    const height = maxY - minY;
    const onScreen =
      maxX > rect.left &&
      minX < rect.right &&
      maxY > rect.top &&
      minY < rect.bottom;

    if (!onScreen || width < 140 || height < 90) {
      out.visible = false;
      return out;
    }

    // Head-overlap guard: never cover Sakshi or Prathamesh's head
    const heads = [this.sakshi?.head, this.prathamesh?.head];
    const padX = 28;
    const padY = 34;
    for (let i = 0; i < heads.length; i++) {
      const h = heads[i];
      if (!h) continue;
      h.updateWorldMatrix(true, false);
      h.getWorldPosition(this._headVec).project(this.camera);
      if (this._headVec.z < -1 || this._headVec.z > 1) continue;
      const hx = rect.left + (this._headVec.x * 0.5 + 0.5) * rect.width;
      const hy = rect.top + (-this._headVec.y * 0.5 + 0.5) * rect.height;
      const overlapsX = hx + padX > minX && hx - padX < maxX;
      const overlapsY = hy + padY > minY && hy - padY < maxY;
      if (overlapsX && overlapsY) {
        out.visible = false;
        return out;
      }
    }

    out.left = Math.round(minX);
    out.top = Math.round(minY);
    out.width = Math.round(width);
    out.height = Math.round(height);
    out.visible = true;
    return out;
  }

  getBonfireScreenRect() {
    return this.projectScreenMesh(
      this.bonfireScreenMesh,
      this.bonfireScreenHalfW,
      this.bonfireScreenHalfH,
      this._screenRect
    );
  }

  attachCoupleToWheel() {
    if (this.coupleOnWheel || !this.ferrisCabins[0]) return;
    this.ferrisCabins[0].add(this.coupleGroup);
    this.coupleGroup.position.set(0, -0.78, 0.05);
    this.coupleGroup.rotation.set(0, 0, 0);
    this.coupleGroup.scale.setScalar(0.72);
    this.coupleAction = 'sit';
    this.coupleOnWheel = true;
    this.activeRide = 'ferriswheel';
    this.onRideChange('ferriswheel');
  }

  detachCoupleFromWheel() {
    if (!this.coupleOnWheel) return;
    this.scene.add(this.coupleGroup);
    this.coupleGroup.scale.setScalar(1);
    this.coupleGroup.position.set(6.0, DECK_Y, -4.4);
    this.coupleGroup.rotation.set(0, -0.6, 0);
    this.coupleYaw = -0.6;
    this.coupleAction = 'idle';
    this.coupleOnWheel = false;
    this.activeRide = null;
    this.onRideChange(null);
  }

  startStoryStage(stageId, options = {}) {
    const instant = Boolean(options.instant);
    this.mode = 'story';
    this.storyStage = stageId;
    this.storyPaused = false;
    this.waypoints = [];
    this.onWaypointsDone = null;
    this.dancePartyBoost = false;

    if (stageId !== 'bonfire') {
      this.exitBonfire();
    }
    if (stageId !== 'wheel' && this.coupleOnWheel) {
      this.detachCoupleFromWheel();
    }
    if (stageId !== 'wheel' && this.activeRide === 'ferriswheel') {
      this.activeRide = null;
      this.onRideChange(null);
    }

    if (stageId === 'boat') {
      this.cameraGoal = null;
      this.coupleAction = 'sit';
      this.boatArrivalProgress = instant ? 1 : 0;
      this.stepOffProgress = instant ? 1 : 0;
      this.isExitingCruise = false;
      this.cruiseBoat.rotation.set(0, 0, 0);
      this.cruiseBoat.position.set(0, 0.1, instant ? this.boatDockZ : this.boatStartZ);
      if (instant) {
        this.detachCoupleFromBoat();
        this.boatPhase = 'on_island';
        this.canGetOffBoat = false;
        this.controls.enabled = true;
        this.coupleGroup.position.copy(this.cruiseExitTargetPos);
        this.coupleGroup.rotation.set(0, Math.PI, 0);
        this.coupleYaw = Math.PI;
        this.emitBoatState();
        this.onStoryStageComplete('boat');
      } else {
        this.attachCoupleToBoat();
        this.boatPhase = 'sailing_to_island';
        this.canGetOffBoat = false;
        this.lockBoatCamera(1, true);
        this.emitBoatState();
      }
      return;
    }

    // Ensure couple is off the arrival boat for later stages
    if (this.coupleOnBoat) {
      this.detachCoupleFromBoat();
      this.boatPhase = 'on_island';
      this.canGetOffBoat = false;
      this.controls.enabled = true;
      this.cruiseBoat.position.set(0, 0.1, this.boatDockZ);
      this.coupleGroup.position.copy(this.cruiseExitTargetPos);
      this.coupleGroup.rotation.set(0, Math.PI, 0);
      this.coupleYaw = Math.PI;
      this.emitBoatState();
    }

    if (stageId === 'gallery') {
      this.walkCouplePath(
        [
          [0, 14.5],
          [-3.8, 9.2],
          [-5.4, 2.0],
          [-5.4, -1.6],
        ],
        () => {
          this.coupleYaw = -2.35;
          this.coupleGroup.rotation.y = this.coupleYaw;
          this.coupleAction = 'idle';
          this.cameraGoal = {
            pos: new THREE.Vector3(-1.4, 4.6, 5.4),
            target: new THREE.Vector3(-7.6, 2.4, -4.0),
          };
          this.onStoryStageComplete('gallery');
        }
      );
      this.cameraGoal = {
        pos: new THREE.Vector3(-1.8, 5.8, 8.6),
        target: new THREE.Vector3(-6.2, 2.4, -2.5),
      };
    } else if (stageId === 'bonfire') {
      this.walkCouplePath(
        [
          [-3.4, 1.8],
          [0.2, 1.6],
          [4.2, 3.8],
          [5.4, 7.0],
        ],
        () => {
          this.coupleYaw = 2.05; // seat cleanly in lower-left foreground facing fire & screen
          this.coupleGroup.rotation.y = this.coupleYaw;
          this.coupleAction = 'sit';
          this.cameraGoal = {
            pos: new THREE.Vector3(4.2, DECK_Y + 2.35, 11.2),
            target: new THREE.Vector3(8.2, DECK_Y + 2.05, 3.5),
          };
          this.onStoryStageComplete('bonfire');
        }
      );
    } else if (stageId === 'dance') {
      this.walkCouplePath(
        [
          [3.6, 5.8],
          [0.0, 5.2],
        ],
        () => {
          this.coupleAction = 'idle'; // wait for user approval before dance routine & YouTube!
          this.dancePartyBoost = false;
          this.cameraGoal = {
            pos: new THREE.Vector3(0, DECK_Y + 3.4, 13.6),
            target: new THREE.Vector3(0, DECK_Y + 2.85, 3.2),
          };
          this.onStoryStageComplete('dance');
        }
      );
    } else if (stageId === 'wheel') {
      this.walkCouplePath(
        [
          [3.0, 1.4],
          [5.8, -2.2],
          [6.0, -4.4],
        ],
        () => {
          this.coupleAction = 'idle'; // wait for user permission before boarding Ferris Wheel!
          this.onStoryStageComplete('wheel');
        }
      );
      this.cameraGoal = {
        pos: new THREE.Vector3(2.8, 5.2, 4.5),
        target: new THREE.Vector3(8.4, 5.8, -5.2),
      };
    } else if (stageId === 'letter') {
      this.walkCouplePath(
        [
          [3.0, -0.8],
          [-2.0, 2.8],
          [-5.2, 6.2],
        ],
        () => {
          this.coupleYaw = -Math.PI / 2; // facing the glowing envelope pedestal
          this.coupleGroup.rotation.y = this.coupleYaw;
          this.coupleAction = 'idle';
          this.cameraGoal = {
            pos: new THREE.Vector3(-2.6, 3.6, 12.2),
            target: new THREE.Vector3(-7.0, 2.2, 6.2),
          };
          this.onStoryStageComplete('letter');
        }
      );
    }
  }

  walkCouplePath(coords, onDone) {
    this.waypoints = coords.map(([x, z]) => new THREE.Vector2(x, z));
    this.onWaypointsDone = onDone || null;
    this.coupleAction = 'walk';
  }

  setJoystickInput(x, y) {
    this.joystick.x = THREE.MathUtils.clamp(x, -1, 1);
    this.joystick.y = THREE.MathUtils.clamp(y, -1, 1);
  }

  setCoupleAction(action) {
    const allowed = ['idle', 'walk', 'run', 'hug', 'dance', 'sit'];
    if (!allowed.includes(action)) return;
    this.coupleAction = action;
  }

  boardCruise() {
    this.exitBonfire();
    this.mode = 'cruise';
    this.activeRide = 'cruise';
    this.boatPhase = 'sailing_to_island';
    this.canGetOffBoat = false;
    this.isExitingCruise = false;
    this.cruiseExitProgress = 0;
    this.waypoints = [];
    this.onWaypointsDone = null;
    this.dancePartyBoost = false;
    if (this.coupleOnWheel) this.detachCoupleFromWheel();
    if (this.cruiseBoat) {
      this.attachCoupleToBoat();
      this.cruiseAngle = Math.atan2(this.cruiseBoat.position.z, this.cruiseBoat.position.x);
      this.lockBoatCamera(1, true);
    }
    this.cameraGoal = null;
    this.onRideChange('cruise');
    this.emitBoatState();
  }

  getOffBoat() {
    if (this.boatPhase === 'stepping_off') return;
    if (!this.coupleOnBoat && !this.canGetOffBoat && this.activeRide !== 'cruise') return;

    this.cruiseBoat.position.set(0, 0.1, this.boatDockZ);
    this.cruiseBoat.rotation.set(0, 0, 0);
    this.detachCoupleFromBoat();
    this.cruiseExitStartPos.copy(this.coupleGroup.position);
    this.cruiseExitProgress = 0;
    this.isExitingCruise = true;
    this.boatPhase = 'stepping_off';
    this.canGetOffBoat = false;
    this.coupleAction = 'walk';
    this.cameraGoal = null;
    this.controls.enabled = false;
    this.ensureCharactersVisible();
    this.emitBoatState();
  }

  enterGalleryView() {
    this.exitBonfire();
    // Detach couple from any parent (boat/wheel) so they sit directly in scene space
    if (this.coupleGroup && this.coupleGroup.parent !== this.scene) {
      this.scene.attach(this.coupleGroup);
    }
    this.coupleOnBoat = false;
    this.coupleOnWheel = false;
    this.activeRide = null;
    this.coupleGroup.scale.setScalar(1);

    // Place Sakshi & Prathamesh at the exact dome center facing forward holding hands
    this.inGalleryView = true;
    this.galleryAutoSpin = true;
    this.gallerySpinAngle = 0;
    this.coupleGroup.position.set(-8.4, DECK_Y + 0.3, -4.6);
    this.coupleYaw = 0;
    this.coupleGroup.rotation.set(0, 0, 0);
    this.coupleAction = 'idle';
    this.ensureCharactersVisible();
    this.onGalleryAutoSpinChange(true);

    // Constrain OrbitControls inside the dome so 360° orbit clearly views the inner photo ring & couple
    this.controls.enabled = true;
    this.controls.minDistance = 0.6;
    this.controls.maxDistance = 4.6;
    this.cameraGoal = {
      pos: new THREE.Vector3(-8.4, DECK_Y + 2.0, -4.6 + 2.45),
      target: new THREE.Vector3(-8.4, DECK_Y + 1.85, -4.6),
    };
  }

  setGalleryAutoSpin(enabled) {
    this.galleryAutoSpin = Boolean(enabled);
    this.onGalleryAutoSpinChange(this.galleryAutoSpin);
  }

  setGalleryRingSlowMo(enabled) {
    this.galleryRingSlowMo = Boolean(enabled);
  }

  seatAtBonfire() {
    this.coupleGroup.position.set(5.4, DECK_Y, 7.0);
    this.coupleYaw = 2.05;
    this.coupleGroup.rotation.y = this.coupleYaw;
    this.coupleAction = 'sit';
    this.cameraGoal = {
      pos: new THREE.Vector3(4.2, DECK_Y + 2.35, 11.2),
      target: new THREE.Vector3(8.2, DECK_Y + 2.05, 3.5),
    };
  }

  danceOnFloor() {
    this.exitBonfire();
    this.coupleGroup.position.set(0, DECK_Y, 5.2);
    this.coupleYaw = 0;
    this.coupleGroup.rotation.set(0, 0, 0);
    this.dancePartyBoost = true;
    this.coupleAction = 'dance';
    this.ensureCharactersVisible();
    this.cameraGoal = {
      pos: new THREE.Vector3(0, DECK_Y + 3.4, 13.6),
      target: new THREE.Vector3(0, DECK_Y + 2.85, 3.2),
    };
  }

  exitGalleryView() {
    this.inGalleryView = false;
    this.galleryAutoSpin = false;
    this.onGalleryAutoSpinChange(false);
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 48;
    this.coupleGroup.position.set(-4.2, DECK_Y, -0.4);
    this.coupleYaw = 0.52;
    this.coupleGroup.rotation.set(0, this.coupleYaw, 0);
    this.coupleAction = 'idle';
    this.resetCamera();
  }

  hugInHeart() {
    this.exitBonfire();
    this.coupleGroup.position.set(-4.8, DECK_Y, 10.6);
    this.coupleAction = 'hug';
    this.cameraGoal = {
      pos: new THREE.Vector3(-4.8 + 2.4, DECK_Y + 2.6, 10.6 + 4.8),
      target: new THREE.Vector3(-4.8, DECK_Y + 1.5, 10.6),
    };
  }

  rideFerrisWheel() {
    this.exitBonfire();
    this.attachCoupleToWheel();
    this.cameraGoal = null;
  }

  exitRide() {
    if (!this.activeRide && !this.canGetOffBoat) return;
    if (this.coupleOnWheel) {
      this.detachCoupleFromWheel();
      this.resetCamera();
      return;
    }
    if (this.activeRide === 'cruise' || this.canGetOffBoat || this.coupleOnBoat) {
      this.getOffBoat();
      return;
    }
    this.activeRide = null;
    this.onRideChange(null);
    this.resetCamera();
  }

  updateCruiseExit(dt) {
    if (this.boatPhase !== 'stepping_off' && !this.isExitingCruise) return;

    this.cruiseExitProgress = Math.min(1, this.cruiseExitProgress + dt / 2.1);
    const t = this.cruiseExitProgress;

    // 2-step jetty path: boat deck edge -> jetty landing -> island deck walk spot
    if (t < 0.48) {
      const seg = t / 0.48;
      this.coupleGroup.position.lerpVectors(this.cruiseExitStartPos, this.cruiseJettyPos, seg);
      this.coupleGroup.position.y += Math.sin(seg * Math.PI) * 0.16;
    } else {
      const seg = (t - 0.48) / 0.52;
      this.coupleGroup.position.lerpVectors(this.cruiseJettyPos, this.cruiseExitTargetPos, seg);
      this.coupleGroup.position.y += Math.sin(seg * Math.PI) * 0.08;
    }

    // Smoothly turn north toward the Welcome Arch
    let diff = Math.PI - this.coupleYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.coupleYaw += diff * Math.min(1, dt * 8);
    this.coupleGroup.rotation.y = this.coupleYaw;
    this.coupleAction = 'walk';
    this.ensureCharactersVisible();

    // Medium-wide follow camera framing BOTH the moored boat and couple stepping off
    this.cameraGoal = null;
    this.controls.enabled = false;
    this._vecA.set(6.2, 4.6, 28.4);
    this.camera.position.lerp(this._vecA, Math.min(1, dt * 3.2));
    this._vecB.set(0, 1.5, 22.4);
    this.controls.target.lerp(this._vecB, Math.min(1, dt * 3.5));
    this.controls.update();

    if (this.cruiseExitProgress >= 1) {
      this.isExitingCruise = false;
      this.boatPhase = 'on_island';
      this.canGetOffBoat = false;
      this.coupleGroup.position.copy(this.cruiseExitTargetPos);
      this.coupleGroup.rotation.set(0, Math.PI, 0);
      this.coupleYaw = Math.PI;
      this.coupleAction = 'idle';
      this.activeRide = null;
      this.controls.enabled = true;
      this.emitBoatState();
      this.onRideChange(null);

      if (this.mode === 'story' && this.storyStage === 'boat') {
        this.onStoryStageComplete('boat');
      } else {
        this.mode = 'freeroam';
        this.resetCamera();
      }
    }
  }

  resetCamera() {
    // Tight 3rd-person behind-the-couple camera framing (mobile-portrait friendly)
    const cx = this.coupleGroup.position.x;
    const cy = this.coupleGroup.position.y;
    const cz = this.coupleGroup.position.z;
    const backX = -Math.sin(this.coupleYaw) * 6.2;
    const backZ = -Math.cos(this.coupleYaw) * 6.2;
    this.cameraGoal = {
      pos: new THREE.Vector3(cx + backX, cy + 3.1, cz + backZ),
      target: new THREE.Vector3(cx, cy + 1.65, cz),
    };
  }

  focusZone(zoneId) {
    if (this.activeRide) this.exitRide();
    const z = this.zones[zoneId];
    if (!z) return;
    this.cameraGoal = {
      pos: z.pos.clone().add(new THREE.Vector3(6.5, 5.2, 8.8)),
      target: z.pos.clone().add(new THREE.Vector3(0, 1.8, 0)),
    };
  }

  triggerFireworks(bursts = 2) {
    const palettes = [0xff6fb5, 0xfde047, 0x38bdf8, 0xc084fc, 0xfb7185, 0x6ee7b7];
    for (let b = 0; b < bursts; b++) {
      const cx = (Math.random() - 0.5) * 32;
      const cy = 14 + Math.random() * 11;
      const cz = -16 + (Math.random() - 0.5) * 20;
      const color = palettes[Math.floor(Math.random() * palettes.length)];

      const count = 72;
      const positions = new Float32Array(count * 3);
      const velocities = [];
      for (let i = 0; i < count; i++) {
        positions[i * 3] = cx;
        positions[i * 3 + 1] = cy;
        positions[i * 3 + 2] = cz;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 3.2 + Math.random() * 4.4;
        velocities.push(
          new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.cos(phi) * speed,
            Math.sin(phi) * Math.sin(theta) * speed
          )
        );
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color,
        size: 0.72,
        map: this.glowTex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const points = new THREE.Points(geo, mat);
      this.scene.add(points);

      this.fireworks.push({ points, geo, mat, velocities, age: -b * 0.35, maxAge: 2.35 });
    }
  }

  spawnCoupleHeart() {
    const heart = createHeartMesh(Math.random() > 0.4 ? 0xff70a6 : 0xffd166, 0.22);
    heart.position.set(
      this.coupleGroup.position.x + (Math.random() - 0.5) * 0.9,
      DECK_Y + 2.1,
      this.coupleGroup.position.z + (Math.random() - 0.5) * 0.5
    );
    heart.userData = { vy: 0.95 + Math.random() * 0.4, age: 0, maxAge: 2.1 };
    this.scene.add(heart);
    this.coupleHearts.push(heart);
  }

  isWalkable(x, z) {
    const inMainDeck = Math.hypot(x, z) <= WALK_RADIUS;
    const inFrontPier = Math.abs(x) <= 2.25 && z >= 13.5 && z <= 22.1;
    const inNorthDock = Math.abs(x) <= 1.75 && z <= -13.5 && z >= -20.2;
    return inMainDeck || inFrontPier || inNorthDock;
  }

  updateStoryBoatArrival(dt) {
    if (this.mode !== 'story' || this.storyStage !== 'boat' || this.storyPaused) return;
    if (this.boatPhase === 'stepping_off' || this.boatPhase === 'on_island') return;

    if (this.boatArrivalProgress < 1) {
      this.boatArrivalProgress = Math.min(1, this.boatArrivalProgress + dt / 4.6);
      const ease = 1 - Math.pow(1 - this.boatArrivalProgress, 3);
      const bz = THREE.MathUtils.lerp(this.boatStartZ, this.boatDockZ, ease);
      this.cruiseBoat.position.set(0, 0.1 + Math.sin(this.elapsed * 1.6) * 0.06, bz);
      this.coupleAction = 'sit';
      this.ensureCharactersVisible();
      this.lockBoatCamera(dt, false);

      if (this.boatArrivalProgress >= 1) {
        // Do NOT auto-detach! Hold at jetty with canGetOffBoat = true until clicked.
        this.boatPhase = 'docked';
        this.canGetOffBoat = true;
        this.cruiseBoat.position.set(0, 0.1, this.boatDockZ);
        this.emitBoatState();
      }
    } else if (this.boatPhase === 'docked') {
      this.cruiseBoat.position.y = 0.1 + Math.sin(this.elapsed * 1.45) * 0.06;
      this.coupleAction = 'sit';
      this.ensureCharactersVisible();
      this.lockBoatCamera(dt, false);
    }
  }

  updateStoryWaypoints(dt) {
    if (this.mode !== 'story' || this.storyPaused || this.waypoints.length === 0) return;

    const target = this.waypoints[0];
    const cx = this.coupleGroup.position.x;
    const cz = this.coupleGroup.position.z;
    const dx = target.x - cx;
    const dz = target.y - cz;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.24) {
      this.waypoints.shift();
      if (this.waypoints.length === 0) {
        const done = this.onWaypointsDone;
        this.onWaypointsDone = null;
        if (done) done();
      }
      return;
    }

    const speed = 4.6;
    const step = Math.min(dist, speed * dt);
    const nx = dx / dist;
    const nz = dz / dist;
    this.coupleGroup.position.set(cx + nx * step, DECK_Y, cz + nz * step);

    // Smooth turning
    const targetYaw = Math.atan2(nx, nz);
    let diff = targetYaw - this.coupleYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.coupleYaw += diff * Math.min(1, dt * 8);
    this.coupleGroup.rotation.y = this.coupleYaw;
    this.coupleAction = 'walk';

    // Tight 3rd-person behind-the-couple following camera while auto-walking
    if (!this.cameraGoal) {
      const bx = this.coupleGroup.position.x - nx * 6.4;
      const bz = this.coupleGroup.position.z - nz * 6.4;
      this._vecA.set(bx, 3.45, bz);
      this.camera.position.lerp(this._vecA, Math.min(1, dt * 2.8));
      this._vecB.set(this.coupleGroup.position.x, 1.85, this.coupleGroup.position.z);
      this.controls.target.lerp(this._vecB, Math.min(1, dt * 3.4));
    }
  }

  updateCoupleMovement(dt) {
    if (this.activeRide || this.mode === 'story' || this.mode === 'cruise' || this.isExitingCruise) {
      this.isWalking = false;
      return;
    }

    let ix = this.joystick.x;
    let iy = this.joystick.y;
    if (this.keys.a || this.keys.left) ix -= 1;
    if (this.keys.d || this.keys.right) ix += 1;
    if (this.keys.w || this.keys.up) iy -= 1;
    if (this.keys.s || this.keys.down) iy += 1;

    const len = Math.hypot(ix, iy);
    if (len > 0.08) {
      ix /= Math.max(1, len);
      iy /= Math.max(1, len);

      // Camera-relative horizontal movement
      this.camera.getWorldDirection(this._camFwd);
      this._camFwd.y = 0;
      if (this._camFwd.lengthSq() < 0.001) this._camFwd.set(0, 0, -1);
      this._camFwd.normalize();
      this._camRight.crossVectors(this._camFwd, THREE.Object3D.DEFAULT_UP).normalize();

      const moveDir = this._vecA
        .copy(this._camFwd)
        .multiplyScalar(-iy)
        .addScaledVector(this._camRight, ix);
      if (moveDir.lengthSq() > 0.001) moveDir.normalize();

      const speed = this.coupleAction === 'run' ? 8.8 : 5.6;
      const dx = moveDir.x * speed * dt;
      const dz = moveDir.z * speed * dt;
      const nextX = this.coupleGroup.position.x + dx;
      const nextZ = this.coupleGroup.position.z + dz;

      let actualDx = 0;
      let actualDz = 0;
      if (this.isWalkable(nextX, nextZ)) {
        this.coupleGroup.position.set(nextX, DECK_Y, nextZ);
        actualDx = dx;
        actualDz = dz;
      } else if (this.isWalkable(nextX, this.coupleGroup.position.z)) {
        this.coupleGroup.position.x = nextX;
        actualDx = dx;
      } else if (this.isWalkable(this.coupleGroup.position.x, nextZ)) {
        this.coupleGroup.position.z = nextZ;
        actualDz = dz;
      }

      // Tight 3rd-person rear-follow camera (respects manual orbit drags!)
      if (!this.cameraGoal && (actualDx !== 0 || actualDz !== 0)) {
        this.camera.position.x += actualDx;
        this.camera.position.z += actualDz;
        this.controls.target.x += actualDx;
        this.controls.target.z += actualDz;

        if (this.elapsed - this.lastUserOrbitTime > 1.2) {
          const bx = this.coupleGroup.position.x - moveDir.x * 5.8;
          const bz = this.coupleGroup.position.z - moveDir.z * 5.8;
          this._vecA.set(bx, DECK_Y + 2.75, bz);
          this.camera.position.lerp(this._vecA, Math.min(1, dt * 2.2));
          this._vecB.set(this.coupleGroup.position.x, DECK_Y + 1.55, this.coupleGroup.position.z);
          this.controls.target.lerp(this._vecB, Math.min(1, dt * 3.0));
        }
      }

      // Smoothly rotate couple toward walking direction
      const targetYaw = Math.atan2(moveDir.x, moveDir.z);
      let diff = targetYaw - this.coupleYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.coupleYaw += diff * Math.min(1, dt * 10);
      this.coupleGroup.rotation.y = this.coupleYaw;

      this.isWalking = true;
      if (this.coupleAction !== 'walk' && this.coupleAction !== 'run') {
        this.coupleAction = 'walk';
      }
    } else {
      if (this.isWalking) {
        this.isWalking = false;
        if (this.coupleAction === 'walk') this.coupleAction = 'idle';
      }
    }

    // Distance detection for nearby interactive zone (including moored boat at front pier!)
    let closestId = null;
    let closestDist = Infinity;
    const frontDockDist = Math.hypot(
      this.coupleGroup.position.x,
      this.coupleGroup.position.z - 21.0
    );
    if (frontDockDist <= 3.6) {
      closestId = 'cruise';
      closestDist = frontDockDist;
    }

    Object.entries(this.zones).forEach(([id, z]) => {
      const dist = Math.hypot(
        this.coupleGroup.position.x - z.pos.x,
        this.coupleGroup.position.z - z.pos.z
      );
      if (dist <= z.radius && dist < closestDist) {
        closestId = id;
        closestDist = dist;
      }
    });

    if (closestId !== this.nearbyZoneId) {
      if (this.nearbyZoneId === 'bonfire' && closestId !== 'bonfire') {
        this.exitBonfire();
      }
      this.nearbyZoneId = closestId;
      this.onNearbyZone(closestId);
    }
  }

  updateCoupleAnimation(dt) {
    const t = this.elapsed;
    const s = this.sakshi;
    const p = this.prathamesh;
    const lerp = Math.min(1, dt * 8);

    // Base neutral positions (holding hands in the middle!)
    let sX = -0.42;
    let pX = 0.42;
    let sYaw = 0;
    let pYaw = 0;
    let sY = 0;
    let pY = 0;
    let sLegSwing = 0;
    let pLegSwing = 0;
    let sOuterArmX = 0;
    let pOuterArmX = 0;
    let sOuterArmZ = 0;
    let pOuterArmZ = 0;
    let sInnerArmZ = 0.48; // Sakshi's right arm reaching toward Prathamesh
    let pInnerArmZ = -0.48; // Prathamesh's left arm reaching toward Sakshi
    let sInnerArmX = 0;
    let pInnerArmX = 0;
    let sBodyLeanX = 0;
    let pBodyLeanX = 0;
    let sBodyLeanZ = 0;
    let pBodyLeanZ = 0;
    let sZ = 0;
    let pZ = 0;
    let legSitX = 0;

    if (this.coupleAction === 'run') {
      sLegSwing = Math.sin(t * 14.5) * 0.88;
      pLegSwing = -sLegSwing;
      sY = Math.abs(Math.sin(t * 14.5)) * 0.16;
      pY = Math.abs(Math.sin(t * 14.5 + 0.25)) * 0.16;
      sOuterArmX = -sLegSwing * 0.95;
      pOuterArmX = -pLegSwing * 0.95;
      sBodyLeanX = 0.22;
      pBodyLeanX = 0.22;
    } else if (this.coupleAction === 'walk') {
      sLegSwing = Math.sin(t * 9.5) * 0.55;
      pLegSwing = -sLegSwing;
      sY = Math.abs(Math.sin(t * 9.5)) * 0.08;
      pY = Math.abs(Math.sin(t * 9.5 + 0.3)) * 0.08;
      sOuterArmX = -sLegSwing * 0.7;
      pOuterArmX = -pLegSwing * 0.7;
    } else if (this.coupleAction === 'hug') {
      sX = -0.2;
      pX = 0.2;
      sYaw = 0.9;
      pYaw = -0.9;
      sInnerArmZ = 0.95;
      pInnerArmZ = -0.95;
      sInnerArmX = -0.85;
      pInnerArmX = -0.85;
      sOuterArmX = -0.8;
      pOuterArmX = -0.8;
      sY = Math.sin(t * 2.2) * 0.025;
      pY = Math.sin(t * 2.2) * 0.025;

      this.heartSpawnTimer += dt;
      if (this.heartSpawnTimer > 0.55) {
        this.heartSpawnTimer = 0;
        this.spawnCoupleHeart();
      }
    } else if (this.coupleAction === 'dance') {
      // Multi-beat choreographed 3D couple dance routine (4 beats x 2.4s = 9.6s seamless loop)
      const beatDur = 2.4;
      const cyclePos = (t % (beatDur * 4)) / beatDur;
      const beatIndex = Math.floor(cyclePos); // 0, 1, 2, 3
      const phase = cyclePos - beatIndex; // 0..1 within current beat

      if (beatIndex === 0) {
        // Beat 1: Waltz sway & alternating step-touch with opposing shoulder tilt
        const sway = Math.sin(phase * Math.PI * 2);
        sX = -0.44 + sway * 0.14;
        pX = 0.44 + sway * 0.14;
        sY = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.08 - 0.03;
        pY = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.08 - 0.03;
        sLegSwing = sway * 0.36;
        pLegSwing = -sway * 0.36;
        sBodyLeanZ = -sway * 0.16;
        pBodyLeanZ = sway * 0.16;
        sYaw = 0.25 + sway * 0.22;
        pYaw = -0.25 + sway * 0.22;
        sOuterArmX = -0.45 + sway * 0.35;
        pOuterArmX = -0.45 - sway * 0.35;
        sInnerArmZ = 0.65 + sway * 0.16;
        pInnerArmZ = -0.65 - sway * 0.16;
      } else if (beatIndex === 1) {
        // Beat 2: Graceful turn orbiting together around center keeping inner hands connected
        const turnA = phase * Math.PI * 2;
        const rOrbit = 0.46;
        sX = -Math.cos(turnA) * rOrbit;
        sZ = Math.sin(turnA) * rOrbit;
        pX = Math.cos(turnA) * rOrbit;
        pZ = -Math.sin(turnA) * rOrbit;
        sYaw = turnA + 0.35;
        pYaw = turnA - 0.35;
        sY = Math.abs(Math.sin(phase * Math.PI * 4)) * 0.09;
        pY = Math.abs(Math.sin(phase * Math.PI * 4)) * 0.09;
        sLegSwing = Math.sin(phase * Math.PI * 4) * 0.32;
        pLegSwing = -sLegSwing;
        sInnerArmZ = 0.85;
        pInnerArmZ = -0.85;
        sInnerArmX = -0.55;
        pInnerArmX = -0.55;
        sOuterArmX = -0.9;
        pOuterArmX = -0.9;
      } else if (beatIndex === 2) {
        // Beat 3: Romantic dip & lift arc (Sakshi leans back sweeping arm; Prathamesh guides waist)
        const dip = Math.sin(phase * Math.PI);
        sX = -0.32 + dip * 0.08;
        pX = 0.32 - dip * 0.06;
        sY = -dip * 0.2;
        pY = dip * 0.04;
        sYaw = 0.65;
        pYaw = -0.78;
        sBodyLeanX = -dip * 0.44;
        sBodyLeanZ = dip * 0.16;
        pBodyLeanX = dip * 0.24;
        sOuterArmX = -0.6 - dip * 1.55;
        sOuterArmZ = -dip * 0.42;
        pOuterArmX = -dip * 1.05;
        sInnerArmZ = 0.92;
        pInnerArmZ = -0.92;
        sInnerArmX = -0.75 * dip;
        pInnerArmX = -0.75 * dip;
        sLegSwing = dip * 0.28;
        pLegSwing = -dip * 0.22;
      } else {
        // Beat 4: Syncopated bounce & joyful spin before looping smoothly back to Beat 1
        const bounce = Math.abs(Math.sin(phase * Math.PI * 4));
        const spin = phase * Math.PI * 2;
        sX = -0.46;
        pX = 0.46;
        sY = bounce * 0.18;
        pY = bounce * 0.16;
        sYaw = spin;
        pYaw = -Math.sin(phase * Math.PI * 2) * 0.48;
        sLegSwing = Math.sin(phase * Math.PI * 4) * 0.42;
        pLegSwing = -sLegSwing;
        sOuterArmX = -1.75 + Math.sin(phase * Math.PI * 4) * 0.45;
        pOuterArmX = -1.75 - Math.sin(phase * Math.PI * 4) * 0.45;
        sOuterArmZ = -0.25;
        pOuterArmZ = 0.25;
        sInnerArmZ = 0.72 + bounce * 0.22;
        pInnerArmZ = -0.72 - bounce * 0.22;
      }

      this.heartSpawnTimer += dt;
      if (this.heartSpawnTimer > 0.72) {
        this.heartSpawnTimer = 0;
        this.spawnCoupleHeart();
      }
    } else if (this.coupleAction === 'sit') {
      sY = -0.34;
      pY = -0.34;
      legSitX = -1.42;
      sInnerArmZ = 0.4;
      pInnerArmZ = -0.4;
    } else {
      // Idle gentle sway holding hands
      sY = Math.sin(t * 2.1) * 0.025;
      pY = Math.sin(t * 2.1 + 0.4) * 0.025;
      sYaw = 0.14 + Math.sin(t * 1.1) * 0.06;
      pYaw = -0.14 - Math.sin(t * 1.1) * 0.06;
    }

    s.root.position.x = THREE.MathUtils.lerp(s.root.position.x, sX, lerp);
    p.root.position.x = THREE.MathUtils.lerp(p.root.position.x, pX, lerp);
    s.root.position.z = THREE.MathUtils.lerp(s.root.position.z, sZ, lerp);
    p.root.position.z = THREE.MathUtils.lerp(p.root.position.z, pZ, lerp);
    s.bodyPivot.position.y = THREE.MathUtils.lerp(s.bodyPivot.position.y, sY, lerp);
    p.bodyPivot.position.y = THREE.MathUtils.lerp(p.bodyPivot.position.y, pY, lerp);
    s.bodyPivot.rotation.x = THREE.MathUtils.lerp(s.bodyPivot.rotation.x, sBodyLeanX, lerp);
    p.bodyPivot.rotation.x = THREE.MathUtils.lerp(p.bodyPivot.rotation.x, pBodyLeanX, lerp);
    s.bodyPivot.rotation.z = THREE.MathUtils.lerp(s.bodyPivot.rotation.z, sBodyLeanZ, lerp);
    p.bodyPivot.rotation.z = THREE.MathUtils.lerp(p.bodyPivot.rotation.z, pBodyLeanZ, lerp);
    s.root.rotation.y = THREE.MathUtils.lerp(s.root.rotation.y, sYaw, lerp);
    p.root.rotation.y = THREE.MathUtils.lerp(p.root.rotation.y, pYaw, lerp);

    s.leftLeg.rotation.x = THREE.MathUtils.lerp(s.leftLeg.rotation.x, legSitX + sLegSwing, lerp);
    s.rightLeg.rotation.x = THREE.MathUtils.lerp(s.rightLeg.rotation.x, legSitX - sLegSwing, lerp);
    p.leftLeg.rotation.x = THREE.MathUtils.lerp(p.leftLeg.rotation.x, legSitX + pLegSwing, lerp);
    p.rightLeg.rotation.x = THREE.MathUtils.lerp(p.rightLeg.rotation.x, legSitX - pLegSwing, lerp);

    s.leftArm.rotation.x = THREE.MathUtils.lerp(s.leftArm.rotation.x, sOuterArmX, lerp);
    s.leftArm.rotation.z = THREE.MathUtils.lerp(s.leftArm.rotation.z, sOuterArmZ, lerp);
    s.rightArm.rotation.z = THREE.MathUtils.lerp(s.rightArm.rotation.z, sInnerArmZ, lerp);
    s.rightArm.rotation.x = THREE.MathUtils.lerp(s.rightArm.rotation.x, sInnerArmX, lerp);

    p.rightArm.rotation.x = THREE.MathUtils.lerp(p.rightArm.rotation.x, pOuterArmX, lerp);
    p.rightArm.rotation.z = THREE.MathUtils.lerp(p.rightArm.rotation.z, pOuterArmZ, lerp);
    p.leftArm.rotation.z = THREE.MathUtils.lerp(p.leftArm.rotation.z, pInnerArmZ, lerp);
    p.leftArm.rotation.x = THREE.MathUtils.lerp(p.leftArm.rotation.x, pInnerArmX, lerp);
  }

  updateResponsiveCameraFov() {
    if (!this.camera) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const aspect = w / h;
    // Widen vertical FOV on narrow portrait phones so couple, boat & arch fit cleanly
    if (aspect < 0.85) {
      const t = THREE.MathUtils.clamp((0.85 - aspect) / 0.45, 0, 1);
      this.camera.fov = THREE.MathUtils.lerp(48, 68, t);
    } else {
      this.camera.fov = 48;
    }
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  bindEvents() {
    this.handleResize = () => {
      if (this.isDisposed) return;
      this.updateResponsiveCameraFov();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const setKey = (code, isDown) => {
      switch (code) {
        case 'KeyW': this.keys.w = isDown; break;
        case 'KeyA': this.keys.a = isDown; break;
        case 'KeyS': this.keys.s = isDown; break;
        case 'KeyD': this.keys.d = isDown; break;
        case 'ArrowUp': this.keys.up = isDown; break;
        case 'ArrowDown': this.keys.down = isDown; break;
        case 'ArrowLeft': this.keys.left = isDown; break;
        case 'ArrowRight': this.keys.right = isDown; break;
        default: break;
      }
    };

    this.handleKeyDown = (e) => setKey(e.code, true);
    this.handleKeyUp = (e) => setKey(e.code, false);

    this.handlePointerMove = (e) => {
      if (this.isDisposed) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.zoneHitMeshes, false);
      const next = hits.length > 0 ? hits[0].object.userData.zoneId : null;
      if (next !== this.hoveredZoneId) {
        this.hoveredZoneId = next;
        this.canvas.style.cursor = next ? 'pointer' : 'grab';
        this.onHoverZone(next);
      }
    };

    this.handlePointerDown = (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    this.handlePointerUp = (e) => {
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 6) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.zoneHitMeshes, false);
      if (hits.length > 0) {
        const zoneId = hits[0].object.userData.zoneId;
        this.onSelectZone(zoneId);
      }
    };

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
  }

  animate(timestamp) {
    if (this.isDisposed) return;
    this.rafId = requestAnimationFrame((t) => this.animate(t));

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;
    this.elapsed += dt;
    const t = this.elapsed;

    // Story boat arrival / cruise exit step-off / guided waypoint walking / free-roam movement
    this.updateStoryBoatArrival(dt);
    this.updateCruiseExit(dt);
    this.updateStoryWaypoints(dt);
    this.updateCoupleMovement(dt);
    this.updateCoupleAnimation(dt);

    // Periodic fireworks in the sky
    this.nextFireworkTimer -= dt;
    if (this.nextFireworkTimer <= 0) {
      this.triggerFireworks(2);
      this.nextFireworkTimer = 3.2 + Math.random() * 2.4;
    }

    // Ocean wave animation
    const oPos = this.ocean.geometry.attributes.position;
    for (let i = 0; i < oPos.count; i++) {
      const ox = oPos.getX(i);
      const oz = oPos.getZ(i);
      oPos.setY(i, Math.sin(ox * 0.14 + t * 1.1) * 0.18 + Math.cos(oz * 0.16 + t * 0.85) * 0.15);
    }
    oPos.needsUpdate = true;
    this.foamRing.scale.setScalar(1 + Math.sin(t * 1.2) * 0.014);

    // Twinkling stars & gentle sky banner pulse
    this.starMat.opacity = 0.78 + Math.sin(t * 1.3) * 0.18;
    if (this.skyBanner) {
      this.skyBanner.position.y = 21.5 + Math.sin(t * 0.9) * 0.45;
      this.skyBanner.material.opacity = 0.86 + Math.sin(t * 1.8) * 0.12;
      this.skyBanner.lookAt(this.camera.position.x, this.skyBanner.position.y, this.camera.position.z);
    }

    // Swaying palm crowns
    this.palmCrowns.forEach((p) => {
      p.crown.rotation.z = Math.sin(t * 1.1 + p.phase) * 0.045;
    });

    // Neon dance floor pulsing tiles synced to the 4-beat dance routine
    const danceBeatPulse = Math.abs(Math.sin((t / 2.4) * Math.PI * 2));
    const danceSpeed = this.dancePartyBoost ? 0.55 : 0.25;
    this.danceTiles.forEach(({ mesh, r, c }) => {
      const hue = ((t * danceSpeed) + (r + c) * 0.085) % 1;
      mesh.material.color.setHSL(hue, 0.9, this.dancePartyBoost ? 0.66 : 0.62);
      mesh.material.emissive.setHSL(hue, 0.95, this.dancePartyBoost ? 0.56 : 0.48);
      mesh.material.emissiveIntensity =
        (this.dancePartyBoost ? 0.72 + danceBeatPulse * 0.72 : 0.55) +
        Math.sin(t * 4.5 + r * 0.8 + c * 0.6) * 0.28;
    });
    if (this.danceLight) {
      this.danceLight.color.setHSL((t * danceSpeed) % 1, 0.9, 0.68);
      this.danceLight.intensity = this.dancePartyBoost ? 2.6 + danceBeatPulse * 2.2 : 1.9;
    }

    // Love letter floating envelope
    if (this.envelopeGroup) {
      this.envelopeGroup.position.y = 2.38 + Math.sin(t * 1.9) * 0.18;
      this.envelopeGroup.rotation.y += dt * 0.65;
    }

    // Gallery & Heart Hug zone floating heart spin + slow-motion round photo ring
    if (this.galleryHeart) {
      this.galleryHeart.rotation.y += dt * 0.8;
      this.galleryHeart.position.y = 9.61 + Math.sin(t * 1.6) * 0.14;
    }
    if (this.galleryPhotoRing && this.galleryRingSlowMo) {
      this.galleryPhotoRing.rotation.y += dt * 0.11; // smooth slow-motion orbit (~0.11 rad/s)
      this.galleryPhotoRing.position.y = 2.11 + Math.sin(t * 0.9) * 0.06;
    }

    // Gentle slow-motion 360° auto-spin inside the Gallery Dome (yields immediately to user drag!)
    if (
      this.inGalleryView &&
      this.galleryAutoSpin &&
      this.elapsed - this.lastUserOrbitTime > 1.0
    ) {
      this.cameraGoal = null;
      this.gallerySpinAngle += dt * 0.14;
      const rSpin = 2.45;
      this._vecA.set(
        this.galleryCenter.x + Math.sin(this.gallerySpinAngle) * rSpin,
        DECK_Y + 2.0,
        this.galleryCenter.z + Math.cos(this.gallerySpinAngle) * rSpin
      );
      this.camera.position.lerp(this._vecA, Math.min(1, dt * 3.0));
      this._vecB.set(this.galleryCenter.x, DECK_Y + 1.85, this.galleryCenter.z);
      this.controls.target.lerp(this._vecB, Math.min(1, dt * 3.5));
    }
    if (this.hugZoneHeart) {
      this.hugZoneHeart.rotation.y += dt * 1.1;
      this.hugZoneHeart.position.y = 2.8 + Math.sin(t * 2.1) * 0.18;
    }

    // Bonfire flicker & music equalizer bars
    this.flames.forEach((f) => {
      const s = 1 + Math.sin(t * 11 + f.phase) * 0.15;
      f.mesh.scale.set(1, s, 1);
      f.mesh.position.y = f.baseY + (s - 1) * 0.25;
    });
    if (this.fireLight) {
      this.fireLight.intensity = 2.6 + Math.sin(t * 9.5) * 0.35;
    }
    this.eqBars.forEach((b) => {
      if (this.bonfireMusicActive) return;
      const scaleY = 0.22 + Math.abs(Math.sin(t * 2.6 + b.phase)) * 0.42;
      b.mesh.scale.y = scaleY;
    });

    // Keep screen-locked Bonfire YouTube iframe projected over the central 3D bonfire screen
    if (this.bonfireMusicActive && this.onBonfireScreenRect) {
      this.onBonfireScreenRect(this.getBonfireScreenRect());
    }

    // Ferris Wheel rotation (cabins remain upright!)
    if (this.ferrisWheelPivot) {
      this.ferrisWheelPivot.rotation.z += dt * 0.18;
      this.ferrisCabins.forEach((cab) => {
        cab.rotation.z = -this.ferrisWheelPivot.rotation.z;
      });
    }

    // Cruise boat bobbing or sailing a scenic loop when boarded
    if (this.cruiseBoat) {
      if (this.activeRide === 'cruise' && this.boatPhase === 'sailing_to_island') {
        this.cruiseAngle += dt * 0.14;
        const r = 27.5;
        const bx = Math.cos(this.cruiseAngle) * r;
        const bz = Math.sin(this.cruiseAngle) * r;
        const heading = Math.atan2(-Math.sin(this.cruiseAngle), Math.cos(this.cruiseAngle));
        this.cruiseBoat.position.set(bx, 0.12 + Math.sin(t * 1.6) * 0.08, bz);
        this.cruiseBoat.rotation.y = heading - Math.PI / 2;
        this.cruiseBoat.rotation.z = Math.sin(t * 1.3) * 0.025;

        this.ensureCharactersVisible();
        this.lockBoatCamera(dt, false);
      } else if (!(this.mode === 'story' && this.storyStage === 'boat')) {
        this.cruiseBoat.position.y = 0.1 + Math.sin(t * 1.45) * 0.08;
      }
    }

    // Ferris Wheel cabin ride camera (orbits with the rotating cabin!)
    if (this.activeRide === 'ferriswheel' && this.ferrisCabins[0]) {
      this.ferrisCabins[0].getWorldPosition(this._vecA);
      const orbitA = t * 0.22;
      this._vecB.set(
        this._vecA.x + Math.sin(orbitA) * 5.2,
        this._vecA.y + 0.8,
        this._vecA.z + Math.cos(orbitA) * 5.2
      );
      this.camera.position.lerp(this._vecB, Math.min(1, dt * 2.8));
      this.controls.target.lerp(this._vecC.set(this._vecA.x, this._vecA.y - 0.6, this._vecA.z), Math.min(1, dt * 3.4));
    }

    // Smooth scripted camera fly-to when not riding
    if (!this.activeRide && this.cameraGoal) {
      const k = Math.min(1, dt * 3.2);
      this.camera.position.lerp(this.cameraGoal.pos, k);
      this.controls.target.lerp(this.cameraGoal.target, k);
      if (
        this.camera.position.distanceTo(this.cameraGoal.pos) < 0.12 &&
        this.controls.target.distanceTo(this.cameraGoal.target) < 0.12
      ) {
        this.cameraGoal = null;
      }
    }
    this.controls.update();

    // Interactive zone ring highlight (nearby OR hovered)
    Object.entries(this.zoneRings).forEach(([id, ring]) => {
      const isNearby = id === this.nearbyZoneId;
      const isHover = id === this.hoveredZoneId;
      const pulse = 1 + Math.sin(t * 3.2) * 0.04;
      ring.scale.setScalar(isNearby || isHover ? pulse * 1.06 : 1);
      ring.material.opacity = isNearby ? 0.9 : isHover ? 0.72 : 0.25;
      ring.material.color.setHex(isNearby ? 0xfde047 : isHover ? 0x7dd3fc : 0xffb3d9);
    });

    // Floating hearts from hug / dance
    for (let i = this.coupleHearts.length - 1; i >= 0; i--) {
      const h = this.coupleHearts[i];
      h.userData.age += dt;
      h.position.y += h.userData.vy * dt;
      h.rotation.y += dt * 1.8;
      if (h.userData.age >= h.userData.maxAge) {
        this.scene.remove(h);
        h.geometry.dispose();
        h.material.dispose();
        this.coupleHearts.splice(i, 1);
      }
    }

    // Fireworks update
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.age += dt;
      if (fw.age < 0) {
        fw.points.visible = false;
        continue;
      }
      fw.points.visible = true;
      const pAttr = fw.geo.attributes.position;
      for (let j = 0; j < fw.velocities.length; j++) {
        const v = fw.velocities[j];
        v.multiplyScalar(0.972);
        v.y -= 2.1 * dt;
        pAttr.setXYZ(
          j,
          pAttr.getX(j) + v.x * dt,
          pAttr.getY(j) + v.y * dt,
          pAttr.getZ(j) + v.z * dt
        );
      }
      pAttr.needsUpdate = true;
      fw.mat.opacity = Math.max(0, 1 - fw.age / fw.maxAge);
      if (fw.age >= fw.maxAge) {
        this.scene.remove(fw.points);
        fw.geo.dispose();
        fw.mat.dispose();
        this.fireworks.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);

    if (this.controls) this.controls.dispose();

    const disposedGeos = new Set();
    const disposedMats = new Set();
    const disposedTexs = new Set(this.sharedTextures);

    this.scene.traverse((obj) => {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        obj.geometry.dispose();
        disposedGeos.add(obj.geometry);
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) disposedTexs.add(m.map);
          if (!disposedMats.has(m)) {
            m.dispose();
            disposedMats.add(m);
          }
        });
      }
    });

    disposedTexs.forEach((tex) => tex.dispose());
    this.renderer.dispose();
  }
}
