import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  CAMERA_PRESETS,
  CameraMode,
  CameraPreset,
  ColorThemeConfig,
  STUDIO_FOCUS_POINTS,
  StudioFocusPoint,
} from '../data/rlvData';
import {
  createConcentricRingTexture,
  createHatchedRingTexture,
  createMeridianStripeTexture,
} from './proceduralTextures';

export interface SelectedPartInfo {
  id: string;
  label: string;
  materialFinish: string;
  swatchHex: string;
}

interface FloatingBody {
  id: string;
  label: string;
  materialFinish: string;
  role: 'primary' | 'accent' | 'shadow' | 'meridian' | 'concentric' | 'ring';
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  basePosition: THREE.Vector3;
  spreadDirection: THREE.Vector3;
  baseRotation: THREE.Euler;
  floatSpeed: number;
  floatAmp: number;
  floatPhase: number;
  spinSpeed: THREE.Vector3;
}

// Pre-allocated scratch math helpers (zero GC inside render loop)
const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scaleVec = new THREE.Vector3(1, 1, 1);
const _focusWorld = new THREE.Vector3();
const _focusGoalTarget = new THREE.Vector3();
const _focusGoalCam = new THREE.Vector3();
const _focusOffset = new THREE.Vector3();

export class ColorSceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private clusterRoot: THREE.Group;
  private isSoftwareGl: boolean;
  private maxAnisotropy: number;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  private bodies: FloatingBody[] = [];
  private backdropParticles: THREE.InstancedMesh | null = null;
  private particleOrigins: Float32Array = new Float32Array(0);

  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rectLight: THREE.RectAreaLight | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private materials: {
    primaryCube: THREE.MeshPhysicalMaterial;
    accentCube: THREE.MeshPhysicalMaterial;
    shadowCube: THREE.MeshPhysicalMaterial;
    meridianSphere: THREE.MeshPhysicalMaterial;
    concentricSphere: THREE.MeshPhysicalMaterial;
    ringMat: THREE.MeshPhysicalMaterial;
    edgeLine: THREE.LineBasicMaterial;
    trimMetal: THREE.MeshStandardMaterial;
    particleMat: THREE.MeshBasicMaterial;
  };

  private targetColors = {
    primary: new THREE.Color(),
    accent: new THREE.Color(),
    shadow: new THREE.Color(),
    ring: new THREE.Color(),
    fog: new THREE.Color(),
    keyLight: new THREE.Color(),
    rimLight: new THREE.Color(),
  };

  private activeTheme: ColorThemeConfig;
  private spreadFactor = 0;
  private currentSpread = 0;
  private scrollProgress = 0;
  private currentScroll = 0;
  private pointerNdc = new THREE.Vector2(0, 0);
  private smoothPointer = new THREE.Vector2(0, 0);

  private cameraMode: CameraMode = 'focus';
  private activeFocusPoint: StudioFocusPoint = STUDIO_FOCUS_POINTS.overview;
  private cameraTransitionActive = false;
  private desiredCamPos = new THREE.Vector3(0.4, 0.3, 9.6);
  private desiredTarget = new THREE.Vector3(1.35, -0.05, 0);

  private raycaster = new THREE.Raycaster();
  private lastRaycastTime = 0;
  private hoveredBodyId: string | null = null;
  private selectedBodyId: string | null = null;
  private focusedBodyId: string | null = STUDIO_FOCUS_POINTS.overview.bodyId;

  private onSelectPart?: (info: SelectedPartInfo | null) => void;
  private onContextLost?: (lost: boolean) => void;

  private texturesToDispose: THREE.Texture[] = [];
  private geometriesToDispose: THREE.BufferGeometry[] = [];

  constructor(
    container: HTMLElement,
    initialTheme: ColorThemeConfig,
    callbacks: {
      onSelectPart?: (info: SelectedPartInfo | null) => void;
      onContextLost?: (lost: boolean) => void;
    } = {},
  ) {
    this.container = container;
    this.activeTheme = initialTheme;
    this.onSelectPart = callbacks.onSelectPart;
    this.onContextLost = callbacks.onContextLost;

    // 1. Software WebGL detection
    this.isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // 2. Renderer initialization (alpha: true allows smooth CSS gradient cross-fades behind fogged 3D scene)
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: true,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    // 3. Scene, Root Cluster & Camera
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(initialTheme.fogColor, 0.036);

    this.clusterRoot = new THREE.Group();
    this.scene.add(this.clusterRoot);

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    this.camera.position.set(0.4, 0.3, 9.6);

    // 4. OrbitControls (manual rotation unlocked in Orbital View; scroll-driven snap in Studio Focus)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(1.35, -0.05, 0);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.enableRotate = false;
    this.controls.minPolarAngle = Math.PI * 0.22;
    this.controls.maxPolarAngle = Math.PI * 0.78;
    this.controls.update();

    this.controls.addEventListener('start', this.handleControlsStart);

    // 5. Studio RoomEnvironment IBL
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 6. Lighting rig
    this.setupLighting(initialTheme);

    // 7. Create shared materials
    const meridianTex = createMeridianStripeTexture(
      initialTheme.stripeBaseHex,
      initialTheme.stripeBandHex,
      this.maxAnisotropy,
    );
    const concentricTex = createConcentricRingTexture(
      initialTheme.stripeBaseHex,
      initialTheme.stripeBandHex,
      this.maxAnisotropy,
    );
    const hatchedTex = createHatchedRingTexture(
      initialTheme.ringHex,
      initialTheme.accentLightHex,
      this.maxAnisotropy,
    );
    this.texturesToDispose.push(meridianTex, concentricTex, hatchedTex);

    this.materials = {
      primaryCube: new THREE.MeshPhysicalMaterial({
        color: initialTheme.primaryHex,
        roughness: 0.56,
        metalness: 0.08,
        clearcoat: 0.12,
        clearcoatRoughness: 0.45,
      }),
      accentCube: new THREE.MeshPhysicalMaterial({
        color: initialTheme.accentLightHex,
        roughness: 0.26,
        metalness: 0.05,
        clearcoat: 0.45,
        clearcoatRoughness: 0.25,
      }),
      shadowCube: new THREE.MeshPhysicalMaterial({
        color: initialTheme.deepShadowHex,
        roughness: 0.72,
        metalness: 0.14,
      }),
      meridianSphere: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: meridianTex,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
      }),
      concentricSphere: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: concentricTex,
        roughness: 0.28,
        metalness: 0.06,
        clearcoat: 0.5,
        clearcoatRoughness: 0.22,
      }),
      ringMat: new THREE.MeshPhysicalMaterial({
        color: initialTheme.ringHex,
        map: hatchedTex,
        roughness: 0.34,
        metalness: 0.1,
        clearcoat: 0.35,
      }),
      edgeLine: new THREE.LineBasicMaterial({
        color: initialTheme.accentLightHex,
        transparent: true,
        opacity: 0.48,
      }),
      trimMetal: new THREE.MeshStandardMaterial({
        color: initialTheme.accentLightHex,
        roughness: 0.22,
        metalness: 0.85,
      }),
      particleMat: new THREE.MeshBasicMaterial({
        color: initialTheme.accentLightHex,
        transparent: true,
        opacity: 0.34,
      }),
    };

    this.syncTargetColors(initialTheme);

    // 8. Build composite 3D sculptures & atmospheric halftone particles
    this.buildSculptureCluster();
    this.buildAtmosphericDots();

    // 9. Pre-warm shaders on GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // 10. Event listeners
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('click', this.handleClick);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    // 11. Start animation loop
    this.clock.start();
    this.tick();
  }

  private setupLighting(theme: ColorThemeConfig) {
    this.hemiLight = new THREE.HemisphereLight('#C7C9FF', '#12102B', 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(theme.keyLightHex, 2.25);
    this.keyLight.position.set(4.5, 6.5, 6.2);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 22;
      const d = 5.5;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);

    const fillLight = new THREE.DirectionalLight('#6B6FC8', 0.85);
    fillLight.position.set(-5.5, -1.5, 4.0);
    this.scene.add(fillLight);

    this.rimLight = new THREE.DirectionalLight(theme.rimLightHex, 1.9);
    this.rimLight.position.set(-2.5, 4.2, -5.5);
    this.scene.add(this.rimLight);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      this.rectLight = new THREE.RectAreaLight('#FFFFFF', 2.4, 5.5, 3.2);
      this.rectLight.position.set(3.2, 3.6, 5.2);
      this.rectLight.lookAt(1.6, 0, 0);
      this.scene.add(this.rectLight);
    }
  }

  private syncTargetColors(theme: ColorThemeConfig) {
    this.targetColors.primary.set(theme.primaryHex);
    this.targetColors.accent.set(theme.accentLightHex);
    this.targetColors.shadow.set(theme.deepShadowHex);
    this.targetColors.ring.set(theme.ringHex);
    this.targetColors.fog.set(theme.fogColor);
    this.targetColors.keyLight.set(theme.keyLightHex);
    this.targetColors.rimLight.set(theme.rimLightHex);
  }

  private createCubeAssembly(
    id: string,
    label: string,
    finish: string,
    role: 'primary' | 'accent' | 'shadow',
    size: number,
    mat: THREE.MeshPhysicalMaterial,
    pos: [number, number, number],
    rot: [number, number, number],
    floatAmp: number,
    floatSpeed: number,
  ) {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.rotation.set(...rot);

    const boxGeo = new RoundedBoxGeometry(size, size, size, 4, size * 0.045);
    const coreMesh = new THREE.Mesh(boxGeo, mat);
    coreMesh.castShadow = !this.isSoftwareGl;
    coreMesh.receiveShadow = !this.isSoftwareGl;
    coreMesh.layers.enable(1);
    group.add(coreMesh);

    const edgeProxyGeo = new THREE.BoxGeometry(size * 1.003, size * 1.003, size * 1.003);
    const edgesGeo = new THREE.EdgesGeometry(edgeProxyGeo, 25);
    edgeProxyGeo.dispose();
    const edgeLines = new THREE.LineSegments(edgesGeo, this.materials.edgeLine);
    group.add(edgeLines);

    const plateGeo = new RoundedBoxGeometry(size * 0.56, size * 0.04, size * 0.56, 2, size * 0.01);
    const plateMesh = new THREE.Mesh(plateGeo, this.materials.trimMetal);
    plateMesh.position.y = size * 0.49;
    group.add(plateMesh);

    this.geometriesToDispose.push(boxGeo, edgesGeo, plateGeo);
    this.clusterRoot.add(group);

    const spreadDir = new THREE.Vector3(pos[0] - 1.5, pos[1], pos[2]).normalize();
    if (spreadDir.lengthSq() < 0.01) spreadDir.set(0, 1, 0);

    this.bodies.push({
      id,
      label,
      materialFinish: finish,
      role,
      group,
      hitMesh: coreMesh,
      basePosition: new THREE.Vector3(...pos),
      spreadDirection: spreadDir,
      baseRotation: new THREE.Euler(...rot),
      floatSpeed,
      floatAmp,
      floatPhase: Math.random() * Math.PI * 2,
      spinSpeed: new THREE.Vector3(0.06, 0.1, 0.04),
    });
  }

  private createSphereAssembly(
    id: string,
    label: string,
    finish: string,
    role: 'meridian' | 'concentric',
    radius: number,
    mat: THREE.MeshPhysicalMaterial,
    pos: [number, number, number],
    rot: [number, number, number],
    floatAmp: number,
    floatSpeed: number,
  ) {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.rotation.set(...rot);

    const sphereGeo = new THREE.SphereGeometry(radius, 48, 36);
    const sphereMesh = new THREE.Mesh(sphereGeo, mat);
    sphereMesh.castShadow = !this.isSoftwareGl;
    sphereMesh.receiveShadow = !this.isSoftwareGl;
    sphereMesh.layers.enable(1);
    group.add(sphereMesh);

    const bandGeo = new THREE.TorusGeometry(radius * 1.012, radius * 0.022, 12, 64);
    const bandMesh = new THREE.Mesh(bandGeo, this.materials.trimMetal);
    bandMesh.rotation.x = Math.PI / 2;
    group.add(bandMesh);

    const capGeo = new THREE.CylinderGeometry(radius * 0.14, radius * 0.18, radius * 0.06, 24);
    const capMesh = new THREE.Mesh(capGeo, this.materials.trimMetal);
    capMesh.position.y = radius * 0.99;
    group.add(capMesh);

    this.geometriesToDispose.push(sphereGeo, bandGeo, capGeo);
    this.clusterRoot.add(group);

    const spreadDir = new THREE.Vector3(pos[0] - 1.5, pos[1], pos[2]).normalize();
    this.bodies.push({
      id,
      label,
      materialFinish: finish,
      role,
      group,
      hitMesh: sphereMesh,
      basePosition: new THREE.Vector3(...pos),
      spreadDirection: spreadDir,
      baseRotation: new THREE.Euler(...rot),
      floatSpeed,
      floatAmp,
      floatPhase: Math.random() * Math.PI * 2,
      spinSpeed: new THREE.Vector3(0.05, 0.24, 0.04),
    });
  }

  private createCutoutRingAssembly(
    id: string,
    label: string,
    pos: [number, number, number],
    rot: [number, number, number],
    outerR: number,
    innerR: number,
  ) {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.rotation.set(...rot);

    const shape = new THREE.Shape();
    shape.absellipse(0, 0, outerR, outerR * 0.72, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path();
    hole.absellipse(0, 0, innerR, innerR * 0.72, 0, Math.PI * 2, true, 0);
    shape.holes.push(hole);

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 48,
    });
    extrudeGeo.center();

    const ringMesh = new THREE.Mesh(extrudeGeo, this.materials.ringMat);
    ringMesh.castShadow = !this.isSoftwareGl;
    ringMesh.receiveShadow = !this.isSoftwareGl;
    ringMesh.layers.enable(1);
    group.add(ringMesh);

    const rimGeo = new THREE.TorusGeometry(outerR * 0.99, 0.014, 10, 64);
    rimGeo.scale(1, 0.72, 1);
    const rimMesh = new THREE.Mesh(rimGeo, this.materials.trimMetal);
    group.add(rimMesh);

    const innerRimGeo = new THREE.TorusGeometry(innerR * 1.02, 0.012, 10, 64);
    innerRimGeo.scale(1, 0.72, 1);
    const innerRimMesh = new THREE.Mesh(innerRimGeo, this.materials.trimMetal);
    group.add(innerRimMesh);

    this.geometriesToDispose.push(extrudeGeo, rimGeo, innerRimGeo);
    this.clusterRoot.add(group);

    const spreadDir = new THREE.Vector3(pos[0] - 1.5, pos[1], pos[2]).normalize();
    this.bodies.push({
      id,
      label,
      materialFinish: 'Hatched Satin Lacquer',
      role: 'ring',
      group,
      hitMesh: ringMesh,
      basePosition: new THREE.Vector3(...pos),
      spreadDirection: spreadDir,
      baseRotation: new THREE.Euler(...rot),
      floatSpeed: 0.65,
      floatAmp: 0.08,
      floatPhase: 1.1,
      spinSpeed: new THREE.Vector3(0.03, 0.05, 0.08),
    });
  }

  private createDiscAssembly(
    id: string,
    label: string,
    role: 'accent' | 'shadow',
    mat: THREE.MeshPhysicalMaterial,
    pos: [number, number, number],
    rot: [number, number, number],
    radius: number,
  ) {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.rotation.set(...rot);

    const discGeo = new THREE.CylinderGeometry(radius, radius, 0.14, 48);
    const discMesh = new THREE.Mesh(discGeo, mat);
    discMesh.castShadow = !this.isSoftwareGl;
    discMesh.receiveShadow = !this.isSoftwareGl;
    discMesh.layers.enable(1);
    group.add(discMesh);

    const collarGeo = new THREE.TorusGeometry(radius * 0.995, 0.015, 10, 64);
    const collarMesh = new THREE.Mesh(collarGeo, this.materials.trimMetal);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = 0.065;
    group.add(collarMesh);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, 0.16, 24);
    const hubMesh = new THREE.Mesh(hubGeo, this.materials.trimMetal);
    group.add(hubMesh);

    this.geometriesToDispose.push(discGeo, collarGeo, hubGeo);
    this.clusterRoot.add(group);

    const spreadDir = new THREE.Vector3(pos[0] - 1.5, pos[1], pos[2]).normalize();
    this.bodies.push({
      id,
      label,
      materialFinish: role === 'accent' ? 'Satin Accent Resin' : 'Matte Obsidian Slate',
      role,
      group,
      hitMesh: discMesh,
      basePosition: new THREE.Vector3(...pos),
      spreadDirection: spreadDir,
      baseRotation: new THREE.Euler(...rot),
      floatSpeed: 0.55,
      floatAmp: 0.06,
      floatPhase: 2.3,
      spinSpeed: new THREE.Vector3(0.02, 0.04, 0.02),
    });
  }

  private buildSculptureCluster() {
    this.createCubeAssembly(
      'hero-cube',
      'Core Product Module',
      'Matte Architectural Finish',
      'primary',
      1.92,
      this.materials.primaryCube,
      [1.22, 0.32, 0.05],
      [0.42, 0.62, -0.18],
      0.07,
      0.75,
    );

    this.createCubeAssembly(
      'periwinkle-cube',
      'Mobile UI Block',
      'Satin Clearcoat Pigment',
      'accent',
      1.26,
      this.materials.accentCube,
      [2.65, -0.02, 0.72],
      [0.36, -0.52, 0.34],
      0.09,
      0.9,
    );

    this.createCubeAssembly(
      'shadow-cube',
      'Cloud Infrastructure Anchor',
      'Matte Obsidian Resin',
      'shadow',
      1.16,
      this.materials.shadowCube,
      [1.76, -1.08, -0.22],
      [0.24, 0.85, 0.14],
      0.06,
      0.68,
    );

    this.createCubeAssembly(
      'mini-cube',
      'API Microservice Node',
      'Satin Clearcoat Pigment',
      'accent',
      0.66,
      this.materials.accentCube,
      [1.48, -1.78, 1.05],
      [0.52, 0.45, -0.35],
      0.11,
      1.05,
    );

    this.createCubeAssembly(
      'depth-cube-top',
      'Background Data Node',
      'Deep Matte Finish',
      'shadow',
      0.72,
      this.materials.shadowCube,
      [2.52, 1.48, -1.1],
      [0.48, -0.35, 0.25],
      0.08,
      0.6,
    );

    this.createSphereAssembly(
      'meridian-sphere',
      'Global WebGL Sphere',
      'Gloss Clearcoat Meridian',
      'meridian',
      0.78,
      this.materials.meridianSphere,
      [3.28, -0.78, 0.94],
      [0.28, 0.1, -0.32],
      0.09,
      0.85,
    );

    this.createSphereAssembly(
      'concentric-sphere',
      'Startup Growth Orb',
      'Satin Concentric Finish',
      'concentric',
      0.56,
      this.materials.concentricSphere,
      [0.32, -1.24, 0.96],
      [0.45, 0.25, 0.3],
      0.08,
      0.95,
    );

    this.createSphereAssembly(
      'upper-orb',
      'Realtime Sync Satellite',
      'Gloss Clearcoat Finish',
      'concentric',
      0.32,
      this.materials.concentricSphere,
      [3.56, 0.95, 0.38],
      [-0.3, 0.4, 0.2],
      0.12,
      1.15,
    );

    this.createSphereAssembly(
      'lower-orb',
      'Edge Delivery Node',
      'Gloss Clearcoat Finish',
      'meridian',
      0.28,
      this.materials.meridianSphere,
      [2.78, -1.86, 0.48],
      [0.2, -0.5, 0.4],
      0.1,
      1.2,
    );

    this.createCutoutRingAssembly(
      'cutout-ring',
      'Design System Ring',
      [-0.36, -0.92, 0.42],
      [0.28, 0.56, -0.62],
      1.05,
      0.56,
    );

    this.createDiscAssembly(
      'upper-disc',
      'Frontend Interface Disc',
      'accent',
      this.materials.accentCube,
      [0.52, 1.38, -0.88],
      [1.15, -0.25, 0.45],
      1.12,
    );

    this.createDiscAssembly(
      'platform-disc',
      'System Foundation Disc',
      'shadow',
      this.materials.shadowCube,
      [3.08, -1.32, -0.55],
      [1.35, 0.12, -0.25],
      1.35,
    );
  }

  private buildAtmosphericDots() {
    const count = 110;
    const dotGeo = new THREE.SphereGeometry(0.028, 8, 8);
    const instanced = new THREE.InstancedMesh(dotGeo, this.materials.particleMat, count);
    instanced.frustumCulled = false;

    this.particleOrigins = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = 0.2 + (Math.random() - 0.3) * 5.6;
      const y = (Math.random() - 0.5) * 4.6;
      const z = -2.2 + (Math.random() - 0.5) * 2.4;
      this.particleOrigins[i * 3] = x;
      this.particleOrigins[i * 3 + 1] = y;
      this.particleOrigins[i * 3 + 2] = z;

      _vec3.set(x, y, z);
      const s = 0.6 + Math.random() * 0.9;
      _scaleVec.set(s, s, s);
      _mat4.compose(_vec3, _quat, _scaleVec);
      instanced.setMatrixAt(i, _mat4);
    }
    instanced.instanceMatrix.needsUpdate = true;
    instanced.computeBoundingSphere();

    this.geometriesToDispose.push(dotGeo);
    this.backdropParticles = instanced;
    this.scene.add(instanced);
  }

  public setTheme(theme: ColorThemeConfig) {
    if (this.activeTheme.id === theme.id) return;
    this.activeTheme = theme;
    this.syncTargetColors(theme);

    const newMeridian = createMeridianStripeTexture(
      theme.stripeBaseHex,
      theme.stripeBandHex,
      this.maxAnisotropy,
    );
    const newConcentric = createConcentricRingTexture(
      theme.stripeBaseHex,
      theme.stripeBandHex,
      this.maxAnisotropy,
    );
    const newHatched = createHatchedRingTexture(
      theme.ringHex,
      theme.accentLightHex,
      this.maxAnisotropy,
    );

    const oldMeridian = this.materials.meridianSphere.map;
    const oldConcentric = this.materials.concentricSphere.map;
    const oldHatched = this.materials.ringMat.map;

    this.materials.meridianSphere.map = newMeridian;
    this.materials.meridianSphere.needsUpdate = true;

    this.materials.concentricSphere.map = newConcentric;
    this.materials.concentricSphere.needsUpdate = true;

    this.materials.ringMat.map = newHatched;
    this.materials.ringMat.needsUpdate = true;

    oldMeridian?.dispose();
    oldConcentric?.dispose();
    oldHatched?.dispose();
    this.texturesToDispose.push(newMeridian, newConcentric, newHatched);
  }

  public setSpread(value: number) {
    this.spreadFactor = THREE.MathUtils.clamp(value, 0, 1);
  }

  public setScrollProgress(progress: number) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
    this.controls.enableRotate = mode === 'orbital';

    if (mode === 'orbital') {
      this.focusedBodyId = null;
      this.cameraTransitionActive = false;
      this.renderer.domElement.style.cursor = this.hoveredBodyId ? 'pointer' : 'grab';
    } else {
      this.focusedBodyId = this.activeFocusPoint.bodyId;
      this.cameraTransitionActive = false;
      this.renderer.domElement.style.cursor = this.hoveredBodyId ? 'pointer' : 'default';
    }
  }

  public setStudioFocus(focusPoint: StudioFocusPoint) {
    this.activeFocusPoint = focusPoint;
    if (this.cameraMode === 'focus') {
      this.focusedBodyId = focusPoint.bodyId;
      this.cameraTransitionActive = false;
    }
  }

  public setCameraPreset(presetId: CameraPreset['id']) {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    this.desiredCamPos.set(...preset.position);
    this.desiredTarget.set(...preset.target);
    this.cameraTransitionActive = true;
  }

  private handleControlsStart = () => {
    this.cameraTransitionActive = false;
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 320);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
  };

  private updatePointer(event: PointerEvent | MouseEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove = (event: PointerEvent) => {
    this.updatePointer(event);
    const now = performance.now();
    if (now - this.lastRaycastTime < 45) return;
    this.lastRaycastTime = now;

    this.raycaster.layers.set(1);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hitTargets = this.bodies.map((b) => b.hitMesh);
    const hits = this.raycaster.intersectObjects(hitTargets, false);

    if (hits.length > 0) {
      const hitMesh = hits[0].object as THREE.Mesh;
      const matched = this.bodies.find((b) => b.hitMesh === hitMesh);
      this.hoveredBodyId = matched ? matched.id : null;
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      this.hoveredBodyId = null;
      this.renderer.domElement.style.cursor = this.cameraMode === 'orbital' ? 'grab' : 'default';
    }
  };

  private handleClick = (event: MouseEvent) => {
    this.updatePointer(event);
    this.raycaster.layers.set(1);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hitTargets = this.bodies.map((b) => b.hitMesh);
    const hits = this.raycaster.intersectObjects(hitTargets, false);

    if (hits.length > 0) {
      const hitMesh = hits[0].object as THREE.Mesh;
      const matched = this.bodies.find((b) => b.hitMesh === hitMesh);
      if (matched) {
        this.selectedBodyId = matched.id;
        const swatchHex = this.resolveRoleHex(matched.role);
        this.onSelectPart?.({
          id: matched.id,
          label: matched.label,
          materialFinish: matched.materialFinish,
          swatchHex,
        });
        return;
      }
    }

    this.selectedBodyId = null;
    this.onSelectPart?.(null);
  };

  private resolveRoleHex(role: FloatingBody['role']): string {
    switch (role) {
      case 'primary':
        return this.activeTheme.primaryHex;
      case 'accent':
        return this.activeTheme.accentLightHex;
      case 'shadow':
        return this.activeTheme.deepShadowHex;
      case 'meridian':
      case 'concentric':
        return this.activeTheme.stripeBandHex;
      case 'ring':
        return this.activeTheme.ringHex;
    }
  }

  private handleContextLost = (event: Event) => {
    event.preventDefault();
    this.onContextLost?.(true);
  };

  private handleContextRestored = () => {
    this.onContextLost?.(false);
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.smoothPointer.x = THREE.MathUtils.damp(
      this.smoothPointer.x,
      this.pointerNdc.x,
      4.5,
      delta,
    );
    this.smoothPointer.y = THREE.MathUtils.damp(
      this.smoothPointer.y,
      this.pointerNdc.y,
      4.5,
      delta,
    );

    this.currentSpread = THREE.MathUtils.damp(this.currentSpread, this.spreadFactor, 5.5, delta);
    this.currentScroll = THREE.MathUtils.damp(this.currentScroll, this.scrollProgress, 5.0, delta);

    // Subtle full-cluster orbital shift tethered to page scroll
    this.clusterRoot.rotation.y = this.currentScroll * 0.85;
    this.clusterRoot.rotation.x = Math.sin(this.currentScroll * Math.PI) * 0.14;
    this.clusterRoot.position.y = Math.sin(this.currentScroll * Math.PI * 2) * 0.15;

    // Smoothly interpolate theme colors
    const colorLerp = 1 - Math.exp(-4.5 * delta);
    this.materials.primaryCube.color.lerp(this.targetColors.primary, colorLerp);
    this.materials.accentCube.color.lerp(this.targetColors.accent, colorLerp);
    this.materials.shadowCube.color.lerp(this.targetColors.shadow, colorLerp);
    this.materials.ringMat.color.lerp(this.targetColors.ring, colorLerp);
    this.materials.edgeLine.color.lerp(this.targetColors.accent, colorLerp);
    this.materials.trimMetal.color.lerp(this.targetColors.accent, colorLerp);
    this.materials.particleMat.color.lerp(this.targetColors.accent, colorLerp);
    this.keyLight.color.lerp(this.targetColors.keyLight, colorLerp);
    this.rimLight.color.lerp(this.targetColors.rimLight, colorLerp);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(this.targetColors.fog, colorLerp);
    }

    // Smooth camera transitions: Studio Focus capability snap vs Orbital View manual presets
    if (this.cameraMode === 'focus' && !this.cameraTransitionActive) {
      const focusBody = this.bodies.find((b) => b.id === this.activeFocusPoint.bodyId);
      if (focusBody) {
        this.clusterRoot.updateMatrixWorld();
        _focusWorld
          .copy(focusBody.basePosition)
          .addScaledVector(focusBody.spreadDirection, this.currentSpread * 1.65)
          .applyMatrix4(this.clusterRoot.matrixWorld);

        _focusGoalTarget.copy(_focusWorld);
        _focusGoalTarget.x += this.activeFocusPoint.targetBiasX;

        const [ox, oy, oz] = this.activeFocusPoint.cameraOffset;
        _focusOffset.set(ox, oy, oz);
        _focusGoalCam.copy(_focusGoalTarget).add(_focusOffset);

        const focusAlpha = 1 - Math.exp(-5.0 * delta);
        this.camera.position.lerp(_focusGoalCam, focusAlpha);
        this.controls.target.lerp(_focusGoalTarget, focusAlpha);
      }
    } else if (this.cameraTransitionActive) {
      const camAlpha = 1 - Math.exp(-4.8 * delta);
      this.camera.position.lerp(this.desiredCamPos, camAlpha);
      this.controls.target.lerp(this.desiredTarget, camAlpha);
      if (
        this.camera.position.distanceTo(this.desiredCamPos) < 0.02 &&
        this.controls.target.distanceTo(this.desiredTarget) < 0.02
      ) {
        this.cameraTransitionActive = false;
      }
    }

    // Animate composite 3D sculptures
    for (let i = 0; i < this.bodies.length; i++) {
      const body = this.bodies[i];
      const wave = Math.sin(elapsed * body.floatSpeed + body.floatPhase) * body.floatAmp;

      _vec3.copy(body.basePosition);
      _vec3.addScaledVector(body.spreadDirection, this.currentSpread * 1.65);
      _vec3.y += wave;
      _vec3.x += this.smoothPointer.x * 0.14;
      _vec3.y += this.smoothPointer.y * 0.1;

      body.group.position.copy(_vec3);
      body.group.rotation.x =
        body.baseRotation.x + Math.sin(elapsed * 0.35 + body.floatPhase) * 0.06;
      body.group.rotation.y = body.baseRotation.y + elapsed * body.spinSpeed.y * 0.35;
      body.group.rotation.z =
        body.baseRotation.z + Math.cos(elapsed * 0.3 + body.floatPhase) * 0.05;

      const isFocused = this.cameraMode === 'focus' && body.id === this.focusedBodyId;
      const isActive = body.id === this.hoveredBodyId || body.id === this.selectedBodyId;
      const targetScale = isActive ? 1.09 : isFocused ? 1.07 : 1.0;
      const nextScale = THREE.MathUtils.damp(body.group.scale.x, targetScale, 8, delta);
      body.group.scale.setScalar(nextScale);
    }

    // Gently drift atmospheric halftone dots
    if (this.backdropParticles) {
      const count = this.backdropParticles.count;
      for (let i = 0; i < count; i++) {
        const ox = this.particleOrigins[i * 3];
        const oy = this.particleOrigins[i * 3 + 1];
        const oz = this.particleOrigins[i * 3 + 2];
        _vec3.set(
          ox + Math.sin(elapsed * 0.4 + i) * 0.06,
          oy + Math.cos(elapsed * 0.35 + i * 0.7) * 0.06,
          oz,
        );
        const s = 0.75 + Math.sin(elapsed * 0.8 + i) * 0.25;
        _scaleVec.set(s, s, s);
        _mat4.compose(_vec3, _quat, _scaleVec);
        this.backdropParticles.setMatrixAt(i, _mat4);
      }
      this.backdropParticles.instanceMatrix.needsUpdate = true;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    this.controls.removeEventListener('start', this.handleControlsStart);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('click', this.handleClick);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.envRT?.dispose();

    this.geometriesToDispose.forEach((g) => g.dispose());
    this.texturesToDispose.forEach((t) => t.dispose());
    Object.values(this.materials).forEach((m) => m.dispose());

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
