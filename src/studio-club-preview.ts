/**
 * Live interactive Three.js 3D Club Studio Room Diorama viewer for studio.html.
 * Renders the 10.0m x 8.4m cutaway architectural dollhouse (honey-oak plank floor,
 * North and West wainscoting/forest-teal plaster walls with recessed West daylight windows,
 * central woven oatmeal-linen area rug, and golden selection halo) and syncs cached .glb
 * furniture/statue meshes in real time with the 2D floorplan designer.
 * Adjacent modules: studio-club-planner drives syncItems(); studio-catalog maps item specs
 * to .glb paths; studio-viewer defines shared StudioLightingMode and StudioViewerError.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinnedHierarchy } from "three/examples/jsm/utils/SkeletonUtils.js";
import { findStudioModel, type ClubFurnitureId } from "./studio-catalog";
import {
  CLUB_ROOM_DEPTH_METERS,
  CLUB_ROOM_WIDTH_METERS,
  findClubFurnitureSpec,
  type ClubPlacedItem,
} from "./studio-club-planner";
import { StudioViewerError, type StudioLightingMode } from "./studio-viewer";

export type ClubDioramaCallbacks = {
  readonly onPendingCountChange: (pendingCount: number) => void;
  readonly onError: (error: StudioViewerError) => void;
};

type DioramaLightingSpec = {
  readonly background: number;
  readonly hemiSky: number;
  readonly hemiGround: number;
  readonly hemiIntensity: number;
  readonly keyColor: number;
  readonly keyIntensity: number;
  readonly fillColor: number;
  readonly fillIntensity: number;
  readonly cornerColor: number;
  readonly cornerIntensity: number;
  readonly cornerDistance: number;
  readonly windowColor: number;
  readonly sunbeamColor: number;
  readonly sunbeamOpacity: number;
};

type PlacedInstanceEntry = {
  readonly instanceId: string;
  readonly itemId: ClubFurnitureId;
  readonly glbPath: string;
  readonly root: THREE.Group;
  placeholder: THREE.Mesh | null;
  loadedModel: THREE.Object3D | null;
  removed: boolean;
};

const GLB_MAGIC = 0x46546c67;
const GLB_VERSION = 2;
const MAX_PIXEL_RATIO = 2;
const WALL_HEIGHT_METERS = 3.2;
const WAINSCOT_HEIGHT_METERS = 1.05;
const WALL_THICKNESS_METERS = 0.18;

const DIORAMA_LIGHTING_SPECS: Readonly<Record<StudioLightingMode, DioramaLightingSpec>> = {
  daylight: {
    background: 0xf2ebdc,
    hemiSky: 0xfffaf0,
    hemiGround: 0xc9ae89,
    hemiIntensity: 1.15,
    keyColor: 0xfff1d6,
    keyIntensity: 2.2,
    fillColor: 0xc4d8ef,
    fillIntensity: 0.72,
    cornerColor: 0xffd9a3,
    cornerIntensity: 1.8,
    cornerDistance: 9.5,
    windowColor: 0xfff6df,
    sunbeamColor: 0xffe9b8,
    sunbeamOpacity: 0.16,
  },
  sunset: {
    background: 0xecd6c8,
    hemiSky: 0xffdbb8,
    hemiGround: 0x8c645a,
    hemiIntensity: 0.95,
    keyColor: 0xffa15c,
    keyIntensity: 2.45,
    fillColor: 0xa69cc7,
    fillIntensity: 0.68,
    cornerColor: 0xffba70,
    cornerIntensity: 2.9,
    cornerDistance: 10.5,
    windowColor: 0xffc082,
    sunbeamColor: 0xffa85e,
    sunbeamOpacity: 0.2,
  },
  evening: {
    background: 0x182131,
    hemiSky: 0x6882b0,
    hemiGround: 0x2b2434,
    hemiIntensity: 0.8,
    keyColor: 0xffcc82,
    keyIntensity: 1.55,
    fillColor: 0x536c9e,
    fillIntensity: 0.65,
    cornerColor: 0xffbe6b,
    cornerIntensity: 4.8,
    cornerDistance: 11.5,
    windowColor: 0x364b75,
    sunbeamColor: 0x6c88bd,
    sunbeamOpacity: 0.07,
  },
};

function isValidGlbBuffer(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) {
    return false;
  }
  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  const version = view.getUint32(4, true);
  return magic === GLB_MAGIC && version === GLB_VERSION;
}

function seededUnit(seed: number): number {
  const raw = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return raw - Math.floor(raw);
}

function createOakFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx !== null) {
    ctx.fillStyle = "#c8965f";
    ctx.fillRect(0, 0, size, size);

    const plankRows = 8;
    const plankHeight = size / plankRows;

    for (let row = 0; row < plankRows; row += 1) {
      const y = row * plankHeight;
      const jointX = Math.floor(((row * 163 + 84) % (size - 96)) + 48);
      const segments: readonly (readonly [number, number, number])[] = [
        [0, jointX, row * 2 + 1],
        [jointX, size - jointX, row * 2 + 2],
      ];

      for (const [segX, segWidth, seed] of segments) {
        const tone = seededUnit(seed);
        const red = Math.round(196 + tone * 20);
        const green = Math.round(145 + tone * 18);
        const blue = Math.round(92 + tone * 15);
        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        ctx.fillRect(segX, y, segWidth, plankHeight);

        // Subtle longitudinal wood grain lines
        for (let g = 0; g < 7; g += 1) {
          const grainOffset = seededUnit(seed * 31 + g * 7) * plankHeight;
          const grainAlpha = 0.05 + seededUnit(seed * 19 + g * 11) * 0.08;
          ctx.fillStyle =
            g % 2 === 0
              ? `rgba(116, 72, 34, ${grainAlpha.toFixed(3)})`
              : `rgba(248, 224, 186, ${(grainAlpha * 0.85).toFixed(3)})`;
          ctx.fillRect(segX, y + grainOffset, segWidth, 1.5);
        }
      }

      // Top highlight edge and bottom bevel groove
      ctx.fillStyle = "rgba(255, 240, 214, 0.16)";
      ctx.fillRect(0, y + 1, size, 1.5);
      ctx.fillStyle = "rgba(92, 58, 28, 0.34)";
      ctx.fillRect(0, y + plankHeight - 2, size, 2);

      // Vertical plank butt joint
      ctx.fillStyle = "rgba(88, 54, 24, 0.38)";
      ctx.fillRect(jointX - 1, y, 2, plankHeight);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.2, 2.7);
  texture.anisotropy = 4;
  return texture;
}

function createWovenRugTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx !== null) {
    ctx.fillStyle = "#ece3d0";
    ctx.fillRect(0, 0, size, size);

    // Fine warp and weft woven linen texture
    for (let i = 0; i < size; i += 4) {
      ctx.fillStyle = i % 8 === 0 ? "rgba(196, 181, 152, 0.24)" : "rgba(255, 250, 240, 0.22)";
      ctx.fillRect(0, i, size, 2);
      ctx.fillStyle = i % 8 === 0 ? "rgba(182, 166, 138, 0.18)" : "rgba(250, 244, 232, 0.18)";
      ctx.fillRect(i, 0, 2, size);
    }

    // Outer antique gold trim border
    ctx.strokeStyle = "#c99b49";
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, size - 40, size - 40);

    // Inner forest-teal woven band
    ctx.strokeStyle = "#284b54";
    ctx.lineWidth = 16;
    ctx.strokeRect(42, 42, size - 84, size - 84);

    // Fine inner gold hairline
    ctx.strokeStyle = "rgba(201, 155, 73, 0.72)";
    ctx.lineWidth = 3;
    ctx.strokeRect(58, 58, size - 116, size - 116);

    // Subtle geometric stitch marks along teal band
    ctx.fillStyle = "rgba(236, 227, 208, 0.55)";
    for (let p = 52; p <= size - 56; p += 20) {
      ctx.fillRect(p, 40, 6, 4);
      ctx.fillRect(p, size - 44, 6, 4);
      ctx.fillRect(40, p, 4, 6);
      ctx.fillRect(size - 44, p, 4, 6);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function collectMaterialTextures(
  material: THREE.Material,
  textures: Set<THREE.Texture>,
): void {
  const add = (texture: THREE.Texture | null | undefined): void => {
    if (texture !== null && texture !== undefined) {
      textures.add(texture);
    }
  };
  if (material instanceof THREE.MeshPhysicalMaterial) {
    add(material.clearcoatMap);
    add(material.clearcoatNormalMap);
    add(material.clearcoatRoughnessMap);
    add(material.sheenColorMap);
    add(material.sheenRoughnessMap);
    add(material.specularColorMap);
    add(material.specularIntensityMap);
    add(material.transmissionMap);
    add(material.thicknessMap);
    add(material.iridescenceMap);
    add(material.iridescenceThicknessMap);
  }
  if (material instanceof THREE.MeshStandardMaterial) {
    add(material.map);
    add(material.normalMap);
    add(material.roughnessMap);
    add(material.metalnessMap);
    add(material.aoMap);
    add(material.emissiveMap);
    add(material.alphaMap);
    add(material.bumpMap);
    add(material.lightMap);
    add(material.envMap);
  } else if (material instanceof THREE.MeshBasicMaterial) {
    add(material.map);
    add(material.alphaMap);
    add(material.aoMap);
    add(material.lightMap);
    add(material.envMap);
  } else if (material instanceof THREE.MeshLambertMaterial) {
    add(material.map);
    add(material.alphaMap);
    add(material.aoMap);
    add(material.emissiveMap);
    add(material.lightMap);
    add(material.envMap);
  } else if (material instanceof THREE.MeshPhongMaterial) {
    add(material.map);
    add(material.normalMap);
    add(material.specularMap);
    add(material.aoMap);
    add(material.emissiveMap);
    add(material.alphaMap);
    add(material.bumpMap);
    add(material.lightMap);
    add(material.envMap);
  }
}

function disposeObjectTree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) {
      return;
    }
    geometries.add(node.geometry);
    if (Array.isArray(node.material)) {
      for (const material of node.material) {
        if (material instanceof THREE.Material) {
          materials.add(material);
          collectMaterialTextures(material, textures);
        }
      }
    } else if (node.material instanceof THREE.Material) {
      materials.add(node.material);
      collectMaterialTextures(node.material, textures);
    }
  });

  for (const texture of textures) {
    texture.dispose();
  }
  for (const material of materials) {
    material.dispose();
  }
  for (const geometry of geometries) {
    geometry.dispose();
  }
}

function normalizePrototype(
  sceneRoot: THREE.Object3D,
  targetHeightMeters: number,
): THREE.Group {
  sceneRoot.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
    if (node instanceof THREE.SkinnedMesh) {
      node.frustumCulled = false;
    }
  });
  sceneRoot.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(sceneRoot);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  if (rawBox.isEmpty()) {
    rawSize.set(1, 1, 1);
    rawCenter.set(0, 0.5, 0);
  } else {
    rawBox.getSize(rawSize);
    rawBox.getCenter(rawCenter);
  }

  const sourceHeight =
    rawSize.y > 0.001 ? rawSize.y : Math.max(rawSize.x, rawSize.z, 0.001);
  const scale = targetHeightMeters / sourceHeight;

  const holder = new THREE.Group();
  holder.add(sceneRoot);
  holder.scale.setScalar(scale);
  holder.position.set(
    -rawCenter.x * scale,
    -rawBox.min.y * scale,
    -rawCenter.z * scale,
  );

  const prototype = new THREE.Group();
  prototype.add(holder);
  return prototype;
}

/**
 * Interactive 3D Three.js cutaway dollhouse diorama for the 10.0m x 8.4m OpenCampus Club Studio.
 * Synchronizes real cached .glb furniture and statue models with the 2D floorplan in real time.
 *
 * Example:
 *   import { createInitialClubPlannerState } from "./studio-club-planner";
 *   import { StudioClubDioramaViewer } from "./studio-club-preview";
 *   const state = createInitialClubPlannerState();
 *   const diorama = new StudioClubDioramaViewer(container, "daylight", {
 *     onPendingCountChange: (pending) => console.log("pending:", pending),
 *     onError: (err) => console.error(err.code),
 *   });
 *   diorama.syncItems(state.items, state.selectedInstanceId);
 *   diorama.setLighting("evening");
 *   diorama.resetCamera();
 *   diorama.dispose();
 */
export class StudioClubDioramaViewer {
  private readonly container: HTMLElement;
  private readonly callbacks: ClubDioramaCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly loader: GLTFLoader;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.DirectionalLight;
  private readonly cornerLight: THREE.PointLight;
  private readonly windowPaneMaterial: THREE.MeshBasicMaterial;
  private readonly sunbeamMaterial: THREE.MeshBasicMaterial;
  private readonly selectionHaloGroup: THREE.Group;
  private readonly selectionHaloRingMaterial: THREE.MeshBasicMaterial;
  private readonly selectionHaloGlowMaterial: THREE.MeshBasicMaterial;
  private readonly itemsGroup: THREE.Group;
  private readonly placeholderGeometry: THREE.BoxGeometry;
  private readonly placeholderMaterial: THREE.MeshStandardMaterial;
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly prototypeCache = new Map<string, THREE.Group>();
  private readonly inFlightLoads = new Map<string, Promise<THREE.Group>>();
  private readonly instances = new Map<string, PlacedInstanceEntry>();
  private readonly loadAbort = new AbortController();
  private readonly resizeObserver: ResizeObserver;
  private readonly handleContextLost: (event: Event) => void;
  private readonly defaultCameraPosition = new THREE.Vector3(5.6, 5.8, 7.2);
  private readonly defaultTarget = new THREE.Vector3(0, 0.65, -0.35);
  private readonly reducedMotion: boolean;

  private selectedHaloBaseScale = 1;
  private frameId: number | null = null;
  private disposed = false;

  constructor(
    container: HTMLElement,
    initialLighting: StudioLightingMode,
    callbacks: ClubDioramaCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "WebGL context creation failed";
      throw new StudioViewerError("webgl-unavailable", reason);
    }

    this.renderer = renderer;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = "club-diorama-canvas";

    this.scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    this.camera.position.copy(this.defaultCameraPosition);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = true;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 17;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();

    this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xc9ae89, 1.15);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    this.keyLight.position.set(6.4, 9.8, 6.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 26;
    this.keyLight.shadow.camera.left = -7.2;
    this.keyLight.shadow.camera.right = 7.2;
    this.keyLight.shadow.camera.top = 7.2;
    this.keyLight.shadow.camera.bottom = -7.2;
    this.keyLight.shadow.bias = -0.0006;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xc4d8ef, 0.72);
    this.fillLight.position.set(-5.8, 5.2, -3.2);
    this.scene.add(this.fillLight);

    this.cornerLight = new THREE.PointLight(0xffd9a3, 1.8, 9.5, 1.6);
    this.cornerLight.position.set(2.4, 2.35, -1.9);
    this.scene.add(this.cornerLight);

    this.windowPaneMaterial = this.trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xfff6df }),
    );
    this.sunbeamMaterial = this.trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0xffe9b8,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    );

    this.buildArchitecturalRoom();

    this.selectionHaloGroup = new THREE.Group();
    this.selectionHaloGroup.visible = false;
    this.selectionHaloRingMaterial = this.trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0xe6b34c,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    );
    this.selectionHaloGlowMaterial = this.trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0xf6cf74,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    );
    this.buildSelectionHalo();
    this.scene.add(this.selectionHaloGroup);

    this.itemsGroup = new THREE.Group();
    this.scene.add(this.itemsGroup);

    this.placeholderGeometry = this.trackGeometry(new THREE.BoxGeometry(1, 1, 1));
    this.placeholderMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xd9be8c,
        roughness: 0.72,
        metalness: 0.05,
        transparent: true,
        opacity: 0.48,
      }),
    );

    this.loader = new GLTFLoader();
    this.setLighting(initialLighting);

    this.container.append(this.renderer.domElement);
    this.resize();

    this.handleContextLost = (event: Event): void => {
      event.preventDefault();
      this.callbacks.onError(
        new StudioViewerError("context-lost", "WebGL rendering context was lost"),
      );
    };
    this.renderer.domElement.addEventListener("webglcontextlost", this.handleContextLost);

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });
    this.resizeObserver.observe(this.container);

    this.tick();
  }

  syncItems(
    items: readonly ClubPlacedItem[],
    selectedInstanceId: string | null,
  ): void {
    if (this.disposed) {
      return;
    }

    const activeIds = new Set<string>();
    for (const item of items) {
      activeIds.add(item.instanceId);
    }

    for (const [instanceId, existing] of this.instances) {
      const nextItem = items.find((candidate) => candidate.instanceId === instanceId);
      if (
        !activeIds.has(instanceId) ||
        nextItem === undefined ||
        nextItem.itemId !== existing.itemId
      ) {
        existing.removed = true;
        this.itemsGroup.remove(existing.root);
        this.instances.delete(instanceId);
      }
    }

    for (const item of items) {
      let entry = this.instances.get(item.instanceId);
      if (entry === undefined) {
        entry = this.createPlacedInstance(item);
        this.instances.set(item.instanceId, entry);
        this.itemsGroup.add(entry.root);
      }
      // Exact Unity -> Three.js mapping: Unity (x, 0, z) with CW yaw -> Three.js (x, 0, -z) with PI - yaw
      entry.root.position.set(item.x, 0, -item.z);
      entry.root.rotation.y = Math.PI - THREE.MathUtils.degToRad(item.yawDegrees);
      entry.root.scale.setScalar(item.scale);
    }

    const selectedItem =
      selectedInstanceId !== null
        ? items.find((item) => item.instanceId === selectedInstanceId)
        : undefined;
    if (selectedItem === undefined) {
      this.selectionHaloGroup.visible = false;
      this.selectedHaloBaseScale = 1;
    } else {
      const spec = findClubFurnitureSpec(selectedItem.itemId);
      const radius =
        Math.max(spec.footprintWidthMeters, spec.footprintDepthMeters) *
        selectedItem.scale *
        0.62;
      this.selectedHaloBaseScale = Math.max(0.45, radius);
      this.selectionHaloGroup.position.set(selectedItem.x, 0.018, -selectedItem.z);
      this.selectionHaloGroup.rotation.y = -THREE.MathUtils.degToRad(
        selectedItem.yawDegrees,
      );
      this.selectionHaloGroup.scale.setScalar(this.selectedHaloBaseScale);
      this.selectionHaloGroup.visible = true;
    }
  }

  setLighting(mode: StudioLightingMode): void {
    if (this.disposed) {
      return;
    }
    const spec = DIORAMA_LIGHTING_SPECS[mode];
    this.scene.background = new THREE.Color(spec.background);
    this.hemiLight.color.setHex(spec.hemiSky);
    this.hemiLight.groundColor.setHex(spec.hemiGround);
    this.hemiLight.intensity = spec.hemiIntensity;
    this.keyLight.color.setHex(spec.keyColor);
    this.keyLight.intensity = spec.keyIntensity;
    this.fillLight.color.setHex(spec.fillColor);
    this.fillLight.intensity = spec.fillIntensity;
    this.cornerLight.color.setHex(spec.cornerColor);
    this.cornerLight.intensity = spec.cornerIntensity;
    this.cornerLight.distance = spec.cornerDistance;
    this.windowPaneMaterial.color.setHex(spec.windowColor);
    this.sunbeamMaterial.color.setHex(spec.sunbeamColor);
    this.sunbeamMaterial.opacity = spec.sunbeamOpacity;
  }

  resetCamera(): void {
    if (this.disposed) {
      return;
    }
    this.camera.position.copy(this.defaultCameraPosition);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
  }

  resize(): void {
    if (this.disposed) {
      return;
    }
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  captureSnapshot(width: number, height: number): HTMLCanvasElement | null {
    if (
      this.disposed ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0 ||
      this.renderer.getContext().isContextLost()
    ) {
      return null;
    }

    const targetWidth = Math.max(1, Math.round(width));
    const targetHeight = Math.max(1, Math.round(height));

    const previousAspect = this.camera.aspect;
    const previousPixelRatio = this.renderer.getPixelRatio();
    const previousSize = new THREE.Vector2();
    this.renderer.getSize(previousSize);
    const previousSelectionVisible = this.selectionHaloGroup.visible;

    try {
      this.selectionHaloGroup.visible = false;
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(targetWidth, targetHeight, false);
      this.camera.aspect = targetWidth / targetHeight;
      this.camera.updateProjectionMatrix();
      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      const snapshot = document.createElement("canvas");
      snapshot.width = targetWidth;
      snapshot.height = targetHeight;
      const ctx = snapshot.getContext("2d");
      if (ctx === null) {
        return null;
      }
      ctx.drawImage(this.renderer.domElement, 0, 0, targetWidth, targetHeight);
      return snapshot;
    } catch {
      return null;
    } finally {
      this.selectionHaloGroup.visible = previousSelectionVisible;
      this.renderer.setPixelRatio(previousPixelRatio);
      this.renderer.setSize(
        Math.max(Math.round(previousSize.x), 1),
        Math.max(Math.round(previousSize.y), 1),
        false,
      );
      this.camera.aspect = previousAspect;
      this.camera.updateProjectionMatrix();
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.loadAbort.abort();

    if (this.frameId !== null) {
      window.cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener(
      "webglcontextlost",
      this.handleContextLost,
    );

    for (const entry of this.instances.values()) {
      entry.removed = true;
    }
    this.instances.clear();
    this.inFlightLoads.clear();
    this.itemsGroup.clear();

    for (const prototype of this.prototypeCache.values()) {
      disposeObjectTree(prototype);
    }
    this.prototypeCache.clear();

    for (const texture of this.ownedTextures) {
      texture.dispose();
    }
    this.ownedTextures.length = 0;

    for (const material of this.ownedMaterials) {
      material.dispose();
    }
    this.ownedMaterials.length = 0;

    for (const geometry of this.ownedGeometries) {
      geometry.dispose();
    }
    this.ownedGeometries.length = 0;

    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private trackGeometry<T extends THREE.BufferGeometry>(geometry: T): T {
    this.ownedGeometries.push(geometry);
    return geometry;
  }

  private trackMaterial<T extends THREE.Material>(material: T): T {
    this.ownedMaterials.push(material);
    return material;
  }

  private trackTexture<T extends THREE.Texture>(texture: T): T {
    this.ownedTextures.push(texture);
    return texture;
  }

  private addRoomBox(
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    material: THREE.Material,
    castShadow: boolean,
    receiveShadow: boolean,
  ): void {
    const geometry = this.trackGeometry(new THREE.BoxGeometry(width, height, depth));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    this.scene.add(mesh);
  }

  private buildArchitecturalRoom(): void {
    const halfWidth = CLUB_ROOM_WIDTH_METERS / 2;
    const halfDepth = CLUB_ROOM_DEPTH_METERS / 2;
    const wallHalfThick = WALL_THICKNESS_METERS / 2;

    const oakTexture = this.trackTexture(createOakFloorTexture());
    const rugTexture = this.trackTexture(createWovenRugTexture());

    const plinthMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x5d4029,
        roughness: 0.86,
        metalness: 0.04,
      }),
    );
    const floorMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: oakTexture,
        roughness: 0.72,
        metalness: 0.04,
      }),
    );
    const stageInlayMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xb7844f,
        roughness: 0.76,
        metalness: 0.04,
      }),
    );
    const rugMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: rugTexture,
        roughness: 0.94,
        metalness: 0.0,
      }),
    );
    const wainscotMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xefe6d4,
        roughness: 0.84,
        metalness: 0.02,
      }),
    );
    const wainscotTrimMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xe3d6be,
        roughness: 0.8,
        metalness: 0.02,
      }),
    );
    const plasterMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x284b54,
        roughness: 0.88,
        metalness: 0.02,
      }),
    );
    const oakTrimMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x8a5f3b,
        roughness: 0.66,
        metalness: 0.05,
      }),
    );
    const baseboardMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x765031,
        roughness: 0.7,
        metalness: 0.04,
      }),
    );
    const crownMaterial = this.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xf4ecdc,
        roughness: 0.78,
        metalness: 0.02,
      }),
    );

    // Cutaway walnut architectural plinth slab beneath the 10.0m x 8.4m oak floor
    this.addRoomBox(
      CLUB_ROOM_WIDTH_METERS + 0.36,
      0.24,
      CLUB_ROOM_DEPTH_METERS + 0.36,
      -0.09,
      -0.125,
      -0.09,
      plinthMaterial,
      false,
      true,
    );

    // Honey-oak plank floor resting cleanly at y = 0
    const floorGeo = this.trackGeometry(
      new THREE.PlaneGeometry(CLUB_ROOM_WIDTH_METERS, CLUB_ROOM_DEPTH_METERS),
    );
    floorGeo.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(floorGeo, floorMaterial);
    floorMesh.receiveShadow = true;
    this.scene.add(floorMesh);

    // Subtle flush wood inlay marking the North display stage zone (+Z Unity -> -Z Three.js)
    const stageGeo = this.trackGeometry(new THREE.PlaneGeometry(7.0, 1.56));
    stageGeo.rotateX(-Math.PI / 2);
    const stageMesh = new THREE.Mesh(stageGeo, stageInlayMaterial);
    stageMesh.position.set(0, 0.003, -3.26);
    stageMesh.receiveShadow = true;
    this.scene.add(stageMesh);

    // Woven oatmeal-linen & teal/gold-trimmed central area rug (4.4m x 3.2m at (0, 0.008, -0.65))
    const rugGeo = this.trackGeometry(new THREE.PlaneGeometry(4.4, 3.2));
    rugGeo.rotateX(-Math.PI / 2);
    const rugMesh = new THREE.Mesh(rugGeo, rugMaterial);
    rugMesh.position.set(0, 0.008, -0.65);
    rugMesh.receiveShadow = true;
    this.scene.add(rugMesh);

    // North Backdrop Wall (z = -4.2, Unity +Z)
    const northZ = -halfDepth - wallHalfThick;
    const upperWallHeight = WALL_HEIGHT_METERS - WAINSCOT_HEIGHT_METERS;
    const upperWallCenterY = WAINSCOT_HEIGHT_METERS + upperWallHeight / 2;

    this.addRoomBox(
      CLUB_ROOM_WIDTH_METERS + WALL_THICKNESS_METERS,
      WAINSCOT_HEIGHT_METERS,
      WALL_THICKNESS_METERS,
      -wallHalfThick,
      WAINSCOT_HEIGHT_METERS / 2,
      northZ,
      wainscotMaterial,
      true,
      true,
    );
    this.addRoomBox(
      CLUB_ROOM_WIDTH_METERS + WALL_THICKNESS_METERS,
      upperWallHeight,
      WALL_THICKNESS_METERS,
      -wallHalfThick,
      upperWallCenterY,
      northZ,
      plasterMaterial,
      true,
      true,
    );
    this.addRoomBox(
      CLUB_ROOM_WIDTH_METERS,
      0.11,
      0.036,
      0,
      0.055,
      -halfDepth + 0.018,
      baseboardMaterial,
      false,
      true,
    );
    this.addRoomBox(
      CLUB_ROOM_WIDTH_METERS + 0.04,
      0.075,
      0.055,
      -0.02,
      WAINSCOT_HEIGHT_METERS,
      -halfDepth + 0.022,
      oakTrimMaterial,
      true,
      true,
    );
    this.addRoomBox(
      CLUB_ROOM_WIDTH_METERS + WALL_THICKNESS_METERS + 0.06,
      0.07,
      WALL_THICKNESS_METERS + 0.05,
      -wallHalfThick,
      WALL_HEIGHT_METERS + 0.035,
      northZ,
      crownMaterial,
      false,
      true,
    );
    // Gallery rail accent on North plaster wall
    this.addRoomBox(
      6.8,
      0.045,
      0.042,
      0,
      2.38,
      -halfDepth + 0.02,
      oakTrimMaterial,
      true,
      true,
    );

    // North wainscoting vertical stiles
    const northStileXs: readonly number[] = [-4.0, -2.0, 0.0, 2.0, 4.0];
    for (const stileX of northStileXs) {
      this.addRoomBox(
        0.09,
        0.82,
        0.024,
        stileX,
        0.54,
        -halfDepth + 0.012,
        wainscotTrimMaterial,
        false,
        true,
      );
    }

    // West Backdrop Wall (x = -5.0, Unity -X) with recessed daylight windows
    const westX = -halfWidth - wallHalfThick;
    this.addRoomBox(
      WALL_THICKNESS_METERS,
      WAINSCOT_HEIGHT_METERS,
      CLUB_ROOM_DEPTH_METERS,
      westX,
      WAINSCOT_HEIGHT_METERS / 2,
      0,
      wainscotMaterial,
      true,
      true,
    );
    this.addRoomBox(
      0.036,
      0.11,
      CLUB_ROOM_DEPTH_METERS,
      -halfWidth + 0.018,
      0.055,
      0,
      baseboardMaterial,
      false,
      true,
    );
    this.addRoomBox(
      0.055,
      0.075,
      CLUB_ROOM_DEPTH_METERS,
      -halfWidth + 0.022,
      WAINSCOT_HEIGHT_METERS,
      0,
      oakTrimMaterial,
      true,
      true,
    );
    this.addRoomBox(
      WALL_THICKNESS_METERS + 0.05,
      0.07,
      CLUB_ROOM_DEPTH_METERS + 0.005,
      westX,
      WALL_HEIGHT_METERS + 0.035,
      0.0275,
      crownMaterial,
      false,
      true,
    );

    // West wainscoting vertical stiles
    const westStileZs: readonly number[] = [-3.1, -1.55, 0.0, 1.55, 3.1];
    for (const stileZ of westStileZs) {
      this.addRoomBox(
        0.024,
        0.82,
        0.09,
        -halfWidth + 0.012,
        0.54,
        stileZ,
        wainscotTrimMaterial,
        false,
        true,
      );
    }

    // Upper West teal plaster piers framing two tall recessed windows at z = -1.35 and z = +1.35
    this.addRoomBox(
      WALL_THICKNESS_METERS,
      upperWallHeight,
      2.0,
      westX,
      upperWallCenterY,
      -3.2,
      plasterMaterial,
      true,
      true,
    );
    this.addRoomBox(
      WALL_THICKNESS_METERS,
      upperWallHeight,
      1.0,
      westX,
      upperWallCenterY,
      0.0,
      plasterMaterial,
      true,
      true,
    );
    this.addRoomBox(
      WALL_THICKNESS_METERS,
      upperWallHeight,
      2.0,
      westX,
      upperWallCenterY,
      3.2,
      plasterMaterial,
      true,
      true,
    );
    // Two tall recessed warm daylight windows with oak casings, sills, and 2x3 mullions
    const windowCenters: readonly number[] = [-1.35, 1.35];
    const windowWidth = 1.7;
    const windowHeight = 1.7;
    const windowCenterY = 2.0;

    for (const centerZ of windowCenters) {
      // Transom plaster above window (y = 2.85..3.20) and apron below sill (y = 1.05..1.15)
      this.addRoomBox(
        WALL_THICKNESS_METERS,
        0.35,
        windowWidth,
        westX,
        3.025,
        centerZ,
        plasterMaterial,
        true,
        true,
      );
      this.addRoomBox(
        WALL_THICKNESS_METERS,
        0.1,
        windowWidth,
        westX,
        1.1,
        centerZ,
        plasterMaterial,
        true,
        true,
      );

      // Luminous recessed pane
      this.addRoomBox(
        0.03,
        windowHeight,
        windowWidth,
        -halfWidth - 0.14,
        windowCenterY,
        centerZ,
        this.windowPaneMaterial,
        false,
        false,
      );

      // Outer oak casing & projecting sill
      this.addRoomBox(
        0.2,
        0.06,
        windowWidth + 0.14,
        -halfWidth - 0.05,
        1.15,
        centerZ,
        oakTrimMaterial,
        true,
        true,
      );
      this.addRoomBox(
        0.16,
        0.055,
        windowWidth + 0.08,
        -halfWidth - 0.07,
        2.85,
        centerZ,
        oakTrimMaterial,
        true,
        true,
      );
      this.addRoomBox(
        0.16,
        windowHeight,
        0.055,
        -halfWidth - 0.07,
        windowCenterY,
        centerZ - windowWidth / 2,
        oakTrimMaterial,
        true,
        true,
      );
      this.addRoomBox(
        0.16,
        windowHeight,
        0.055,
        -halfWidth - 0.07,
        windowCenterY,
        centerZ + windowWidth / 2,
        oakTrimMaterial,
        true,
        true,
      );

      // Interior 2x3 mullions
      this.addRoomBox(
        0.05,
        windowHeight,
        0.04,
        -halfWidth - 0.09,
        windowCenterY,
        centerZ,
        oakTrimMaterial,
        true,
        false,
      );
      this.addRoomBox(
        0.05,
        0.04,
        windowWidth,
        -halfWidth - 0.09,
        1.72,
        centerZ,
        oakTrimMaterial,
        true,
        false,
      );
      this.addRoomBox(
        0.05,
        0.04,
        windowWidth,
        -halfWidth - 0.09,
        2.28,
        centerZ,
        oakTrimMaterial,
        true,
        false,
      );

      // Soft warm daylight patch cast across the oak floor
      const sunGeo = this.trackGeometry(new THREE.PlaneGeometry(2.2, 1.55));
      sunGeo.rotateX(-Math.PI / 2);
      const sunMesh = new THREE.Mesh(sunGeo, this.sunbeamMaterial);
      sunMesh.position.set(-halfWidth + 1.35, 0.005, centerZ);
      this.scene.add(sunMesh);
    }
  }

  private buildSelectionHalo(): void {
    const ringGeo = this.trackGeometry(new THREE.RingGeometry(0.84, 1.0, 56));
    ringGeo.rotateX(-Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, this.selectionHaloRingMaterial);

    const glowGeo = this.trackGeometry(new THREE.CircleGeometry(0.84, 56));
    glowGeo.rotateX(-Math.PI / 2);
    const glowMesh = new THREE.Mesh(glowGeo, this.selectionHaloGlowMaterial);

    // Flat front directional triangle pointing toward local +Z (yaw = 0 South)
    const pointerGeo = this.trackGeometry(
      new THREE.CircleGeometry(0.16, 3, -Math.PI / 2),
    );
    pointerGeo.rotateX(-Math.PI / 2);
    const pointerMesh = new THREE.Mesh(pointerGeo, this.selectionHaloRingMaterial);
    pointerMesh.position.set(0, 0.001, 1.12);

    this.selectionHaloGroup.add(glowMesh, ringMesh, pointerMesh);
  }

  private createPlacedInstance(item: ClubPlacedItem): PlacedInstanceEntry {
    const spec = findClubFurnitureSpec(item.itemId);
    const modelEntry = findStudioModel(spec.studioModelId);
    const root = new THREE.Group();

    const entry: PlacedInstanceEntry = {
      instanceId: item.instanceId,
      itemId: item.itemId,
      glbPath: modelEntry.glbPath,
      root,
      placeholder: null,
      loadedModel: null,
      removed: false,
    };

    const cached = this.prototypeCache.get(modelEntry.glbPath);
    if (cached !== undefined) {
      const cloned = cloneSkinnedHierarchy(cached);
      root.add(cloned);
      entry.loadedModel = cloned;
      return entry;
    }

    const boxHeight = Math.max(0.32, modelEntry.targetHeightMeters * 0.72);
    const placeholder = new THREE.Mesh(
      this.placeholderGeometry,
      this.placeholderMaterial,
    );
    placeholder.scale.set(
      spec.footprintWidthMeters * 0.68,
      boxHeight,
      spec.footprintDepthMeters * 0.68,
    );
    placeholder.position.y = boxHeight / 2;
    placeholder.castShadow = true;
    placeholder.receiveShadow = true;
    root.add(placeholder);
    entry.placeholder = placeholder;

    void this.ensurePrototypeLoaded(
      modelEntry.glbPath,
      modelEntry.targetHeightMeters,
    ).then(
      (prototype) => {
        if (this.disposed || entry.removed) {
          return;
        }
        if (this.instances.get(entry.instanceId) !== entry) {
          return;
        }
        if (entry.placeholder !== null) {
          entry.root.remove(entry.placeholder);
          entry.placeholder = null;
        }
        const cloned = cloneSkinnedHierarchy(prototype);
        entry.root.add(cloned);
        entry.loadedModel = cloned;
      },
      () => {
        // Error callback is already notified inside ensurePrototypeLoaded; keep placeholder visible.
      },
    );

    return entry;
  }

  private ensurePrototypeLoaded(
    glbPath: string,
    targetHeightMeters: number,
  ): Promise<THREE.Group> {
    const cached = this.prototypeCache.get(glbPath);
    if (cached !== undefined) {
      return Promise.resolve(cached);
    }

    const inFlight = this.inFlightLoads.get(glbPath);
    if (inFlight !== undefined) {
      return inFlight;
    }

    const loadPromise = (async (): Promise<THREE.Group> => {
      let response: Response;
      try {
        response = await fetch(glbPath, { signal: this.loadAbort.signal });
      } catch (error) {
        if (this.loadAbort.signal.aborted || this.disposed) {
          throw new StudioViewerError("load-failed", "diorama model load aborted");
        }
        const reason =
          error instanceof Error ? error.message : "network request failed";
        const viewerError = new StudioViewerError("load-failed", reason);
        this.callbacks.onError(viewerError);
        throw viewerError;
      }

      if (!response.ok) {
        const viewerError = new StudioViewerError(
          "load-failed",
          `diorama model request failed with HTTP ${response.status}`,
        );
        if (!this.disposed) {
          this.callbacks.onError(viewerError);
        }
        throw viewerError;
      }

      const buffer = await response.arrayBuffer();
      if (this.disposed) {
        throw new StudioViewerError("load-failed", "diorama viewer is disposed");
      }
      if (!isValidGlbBuffer(buffer)) {
        const viewerError = new StudioViewerError(
          "invalid-glb",
          `diorama asset ${glbPath} does not have a valid glTF 2.0 binary header`,
        );
        this.callbacks.onError(viewerError);
        throw viewerError;
      }

      let gltf;
      try {
        gltf = await this.loader.parseAsync(buffer, "");
      } catch (error) {
        const reason = error instanceof Error ? error.message : "GLB parse failure";
        const viewerError = new StudioViewerError("load-failed", reason);
        if (!this.disposed) {
          this.callbacks.onError(viewerError);
        }
        throw viewerError;
      }

      if (this.disposed) {
        disposeObjectTree(gltf.scene);
        throw new StudioViewerError("load-failed", "diorama viewer is disposed");
      }

      const prototype = normalizePrototype(gltf.scene, targetHeightMeters);
      this.prototypeCache.set(glbPath, prototype);
      return prototype;
    })();

    this.inFlightLoads.set(glbPath, loadPromise);
    this.callbacks.onPendingCountChange(this.inFlightLoads.size);

    void loadPromise.finally(() => {
      this.inFlightLoads.delete(glbPath);
      if (!this.disposed) {
        this.callbacks.onPendingCountChange(this.inFlightLoads.size);
      }
    });

    return loadPromise;
  }

  private tick = (): void => {
    if (this.disposed) {
      return;
    }
    this.frameId = window.requestAnimationFrame(this.tick);
    if (this.selectionHaloGroup.visible && !this.reducedMotion) {
      const elapsedSeconds = performance.now() * 0.001;
      const wave = Math.sin(elapsedSeconds * 3.1);
      const pulse = 1 + wave * 0.045;
      this.selectionHaloGroup.scale.setScalar(this.selectedHaloBaseScale * pulse);
      this.selectionHaloRingMaterial.opacity = 0.72 + wave * 0.2;
      this.selectionHaloGlowMaterial.opacity = 0.14 + wave * 0.05;
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}
