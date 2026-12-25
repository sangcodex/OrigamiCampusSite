/**
 * Interactive Three.js WebGL binary glTF 2.0 (.glb and .vrm) viewer for the 3D Studio showcase
 * and local DIY inspector. Owns WebGL renderer lifecycle, lighting moods, pedestal framing,
 * binary glTF 2.0 header validation, mesh statistics extraction, and clean GPU resource disposal.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type StudioLightingMode = "daylight" | "sunset" | "evening";

export type StudioModelStats = {
  readonly triangleCount: number;
  readonly meshCount: number;
  readonly rawWidth: number;
  readonly rawHeight: number;
  readonly rawDepth: number;
  readonly normalizedHeight: number;
  readonly sourceLabel: string;
};

export type StudioViewerErrorCode =
  | "webgl-unavailable"
  | "invalid-glb"
  | "load-failed"
  | "context-lost";

export class StudioViewerError extends Error {
  override readonly name = "StudioViewerError";

  constructor(
    readonly code: StudioViewerErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export type StudioViewerCallbacks = {
  readonly onStats: (stats: StudioModelStats) => void;
  readonly onError: (error: StudioViewerError) => void;
};

const GLB_MAGIC = 0x46546c67;
const GLB_VERSION = 2;
const TARGET_DISPLAY_HEIGHT = 1.65;
const MAX_PIXEL_RATIO = 2;

type LightingSpec = {
  readonly background: number;
  readonly hemiSky: number;
  readonly hemiGround: number;
  readonly hemiIntensity: number;
  readonly keyColor: number;
  readonly keyIntensity: number;
  readonly fillColor: number;
  readonly fillIntensity: number;
  readonly rimColor: number;
  readonly rimIntensity: number;
  readonly pedestalColor: number;
  readonly ringColor: number;
};

const LIGHTING_SPECS: Readonly<Record<StudioLightingMode, LightingSpec>> = {
  daylight: {
    background: 0xf5efe2,
    hemiSky: 0xfffaf0,
    hemiGround: 0xd9cbb4,
    hemiIntensity: 1.25,
    keyColor: 0xfff4df,
    keyIntensity: 2.1,
    fillColor: 0xcbd9eb,
    fillIntensity: 0.75,
    rimColor: 0xffd2b5,
    rimIntensity: 0.85,
    pedestalColor: 0xeae0cc,
    ringColor: 0xb93d2b,
  },
  sunset: {
    background: 0xf0dcd0,
    hemiSky: 0xffdfbf,
    hemiGround: 0x8e6b6b,
    hemiIntensity: 1.05,
    keyColor: 0xffa86a,
    keyIntensity: 2.4,
    fillColor: 0xa79ec4,
    fillIntensity: 0.7,
    rimColor: 0xffd79e,
    rimIntensity: 1.2,
    pedestalColor: 0xdec4b4,
    ringColor: 0x9f3328,
  },
  evening: {
    background: 0x1b2333,
    hemiSky: 0x738bb8,
    hemiGround: 0x2a2433,
    hemiIntensity: 0.95,
    keyColor: 0xffcf87,
    keyIntensity: 2.2,
    fillColor: 0x5c75a6,
    fillIntensity: 0.8,
    rimColor: 0xf0a657,
    rimIntensity: 1.35,
    pedestalColor: 0x263147,
    ringColor: 0xe09f4e,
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

function disposeTexture(texture: THREE.Texture | null | undefined): void {
  if (texture !== null && texture !== undefined) {
    texture.dispose();
  }
}

function disposeMaterial(material: THREE.Material): void {
  if (material instanceof THREE.MeshPhysicalMaterial) {
    disposeTexture(material.clearcoatMap);
    disposeTexture(material.clearcoatNormalMap);
    disposeTexture(material.clearcoatRoughnessMap);
    disposeTexture(material.sheenColorMap);
    disposeTexture(material.sheenRoughnessMap);
    disposeTexture(material.specularColorMap);
    disposeTexture(material.specularIntensityMap);
    disposeTexture(material.transmissionMap);
    disposeTexture(material.thicknessMap);
    disposeTexture(material.iridescenceMap);
    disposeTexture(material.iridescenceThicknessMap);
  }
  if (material instanceof THREE.MeshStandardMaterial) {
    disposeTexture(material.map);
    disposeTexture(material.normalMap);
    disposeTexture(material.roughnessMap);
    disposeTexture(material.metalnessMap);
    disposeTexture(material.aoMap);
    disposeTexture(material.emissiveMap);
    disposeTexture(material.alphaMap);
    disposeTexture(material.bumpMap);
    disposeTexture(material.lightMap);
    disposeTexture(material.envMap);
  } else if (material instanceof THREE.MeshBasicMaterial) {
    disposeTexture(material.map);
    disposeTexture(material.alphaMap);
    disposeTexture(material.aoMap);
    disposeTexture(material.lightMap);
    disposeTexture(material.envMap);
  } else if (material instanceof THREE.MeshLambertMaterial) {
    disposeTexture(material.map);
    disposeTexture(material.alphaMap);
    disposeTexture(material.aoMap);
    disposeTexture(material.emissiveMap);
    disposeTexture(material.lightMap);
    disposeTexture(material.envMap);
  } else if (material instanceof THREE.MeshPhongMaterial) {
    disposeTexture(material.map);
    disposeTexture(material.normalMap);
    disposeTexture(material.specularMap);
    disposeTexture(material.aoMap);
    disposeTexture(material.emissiveMap);
    disposeTexture(material.alphaMap);
    disposeTexture(material.bumpMap);
    disposeTexture(material.lightMap);
    disposeTexture(material.envMap);
  }
  material.dispose();
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) {
      return;
    }
    node.geometry.dispose();
    if (Array.isArray(node.material)) {
      for (const material of node.material) {
        if (material instanceof THREE.Material) {
          disposeMaterial(material);
        }
      }
    } else if (node.material instanceof THREE.Material) {
      disposeMaterial(node.material);
    }
  });
}

function measureObject(root: THREE.Object3D): {
  readonly meshCount: number;
  readonly triangleCount: number;
} {
  let meshCount = 0;
  let triangleCount = 0;
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) {
      return;
    }
    meshCount += 1;
    const geometry: THREE.BufferGeometry = node.geometry;
    if (geometry.index !== null) {
      triangleCount += Math.floor(geometry.index.count / 3);
    } else {
      const position = geometry.getAttribute("position");
      if (position !== undefined) {
        triangleCount += Math.floor(position.count / 3);
      }
    }
  });
  return { meshCount, triangleCount };
}

/**
 * Interactive 360-degree Three.js GLB showcase viewer.
 *
 * Example:
 *   import { StudioGlbViewer } from "./studio-viewer";
 *   const viewer = new StudioGlbViewer(container, "daylight", true, {
 *     onStats: (stats) => console.log(stats.triangleCount),
 *     onError: (err) => console.error(err.code),
 *   });
 *   await viewer.loadUrl("./models/naiwa_classic.glb", "Naiwa");
 *   viewer.dispose();
 */
export class StudioGlbViewer {
  private readonly container: HTMLElement;
  private readonly callbacks: StudioViewerCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly loader: GLTFLoader;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly pedestalMesh: THREE.Mesh;
  private readonly pedestalMaterial: THREE.MeshStandardMaterial;
  private readonly ringMesh: THREE.Mesh;
  private readonly ringMaterial: THREE.MeshBasicMaterial;
  private readonly resizeObserver: ResizeObserver;
  private readonly handleContextLost: (event: Event) => void;
  private readonly defaultCameraPosition = new THREE.Vector3(0, 1.35, 3.4);
  private readonly defaultTarget = new THREE.Vector3(0, 0.78, 0);

  private activeModel: THREE.Object3D | null = null;
  private activeAbort: AbortController | null = null;
  private loadSequence = 0;
  private frameId: number | null = null;
  private disposed = false;

  constructor(
    container: HTMLElement,
    initialLighting: StudioLightingMode,
    initialAutoRotate: boolean,
    callbacks: StudioViewerCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "WebGL context creation failed";
      throw new StudioViewerError("webgl-unavailable", reason);
    }

    this.renderer = renderer;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = "studio-canvas";

    this.scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 100);
    this.camera.position.copy(this.defaultCameraPosition);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = true;
    this.controls.minDistance = 0.85;
    this.controls.maxDistance = 9.5;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.autoRotate = initialAutoRotate;
    this.controls.autoRotateSpeed = 1.6;
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();

    this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xd9cbb4, 1.25);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff4df, 2.1);
    this.keyLight.position.set(3.2, 5.4, 3.8);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 16;
    this.keyLight.shadow.camera.left = -2.6;
    this.keyLight.shadow.camera.right = 2.6;
    this.keyLight.shadow.camera.top = 2.6;
    this.keyLight.shadow.camera.bottom = -2.6;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xcbd9eb, 0.75);
    this.fillLight.position.set(-3.4, 2.4, 2.1);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffd2b5, 0.85);
    this.rimLight.position.set(-1.6, 3.6, -3.8);
    this.scene.add(this.rimLight);

    const pedestalGeo = new THREE.CylinderGeometry(1.38, 1.46, 0.09, 64);
    this.pedestalMaterial = new THREE.MeshStandardMaterial({
      color: 0xeae0cc,
      roughness: 0.88,
      metalness: 0.02,
    });
    this.pedestalMesh = new THREE.Mesh(pedestalGeo, this.pedestalMaterial);
    this.pedestalMesh.position.y = -0.045;
    this.pedestalMesh.receiveShadow = true;
    this.scene.add(this.pedestalMesh);

    const ringGeo = new THREE.RingGeometry(1.24, 1.275, 64);
    ringGeo.rotateX(-Math.PI / 2);
    this.ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xb93d2b,
      transparent: true,
      opacity: 0.45,
    });
    this.ringMesh = new THREE.Mesh(ringGeo, this.ringMaterial);
    this.ringMesh.position.y = 0.002;
    this.scene.add(this.ringMesh);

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

  setLighting(mode: StudioLightingMode): void {
    if (this.disposed) {
      return;
    }
    const spec = LIGHTING_SPECS[mode];
    this.scene.background = new THREE.Color(spec.background);
    this.renderer.setClearColor(spec.background, 1);
    this.hemiLight.color.setHex(spec.hemiSky);
    this.hemiLight.groundColor.setHex(spec.hemiGround);
    this.hemiLight.intensity = spec.hemiIntensity;
    this.keyLight.color.setHex(spec.keyColor);
    this.keyLight.intensity = spec.keyIntensity;
    this.fillLight.color.setHex(spec.fillColor);
    this.fillLight.intensity = spec.fillIntensity;
    this.rimLight.color.setHex(spec.rimColor);
    this.rimLight.intensity = spec.rimIntensity;
    this.pedestalMaterial.color.setHex(spec.pedestalColor);
    this.ringMaterial.color.setHex(spec.ringColor);
  }

  setAutoRotate(enabled: boolean): void {
    if (this.disposed) {
      return;
    }
    this.controls.autoRotate = enabled;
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

  captureTransparentSnapshot(
    width: number,
    height: number,
  ): HTMLCanvasElement | null {
    if (
      this.disposed ||
      this.activeModel === null ||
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

    const previousBackground = this.scene.background;
    const previousPedestalVisible = this.pedestalMesh.visible;
    const previousRingVisible = this.ringMesh.visible;
    const previousAspect = this.camera.aspect;
    const previousPixelRatio = this.renderer.getPixelRatio();
    const previousSize = new THREE.Vector2();
    this.renderer.getSize(previousSize);
    const previousClearColor = new THREE.Color();
    this.renderer.getClearColor(previousClearColor);
    const previousClearAlpha = this.renderer.getClearAlpha();

    try {
      this.scene.background = null;
      this.pedestalMesh.visible = false;
      this.ringMesh.visible = false;
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(targetWidth, targetHeight, false);
      this.camera.aspect = targetWidth / targetHeight;
      this.camera.updateProjectionMatrix();
      this.controls.update();
      this.renderer.clear(true, true, true);
      this.renderer.render(this.scene, this.camera);

      const snapshot = document.createElement("canvas");
      snapshot.width = targetWidth;
      snapshot.height = targetHeight;
      const ctx = snapshot.getContext("2d");
      if (ctx === null) {
        return null;
      }
      ctx.clearRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(this.renderer.domElement, 0, 0, targetWidth, targetHeight);
      return snapshot;
    } catch {
      return null;
    } finally {
      this.scene.background = previousBackground;
      this.pedestalMesh.visible = previousPedestalVisible;
      this.ringMesh.visible = previousRingVisible;
      this.renderer.setClearColor(previousClearColor, previousClearAlpha);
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

  async loadUrl(url: string, sourceLabel: string): Promise<StudioModelStats> {
    if (this.disposed) {
      throw new StudioViewerError("load-failed", "viewer is disposed");
    }
    this.abortInFlight();
    const controller = new AbortController();
    this.activeAbort = controller;
    const sequence = ++this.loadSequence;

    let response: Response;
    try {
      response = await fetch(url, { signal: controller.signal });
    } catch (error) {
      if (controller.signal.aborted) {
        throw new StudioViewerError("load-failed", "model request aborted");
      }
      const message = error instanceof Error ? error.message : "network request failed";
      const viewerError = new StudioViewerError("load-failed", message);
      this.callbacks.onError(viewerError);
      throw viewerError;
    }

    if (!response.ok) {
      const viewerError = new StudioViewerError(
        "load-failed",
        `model request failed with HTTP ${response.status}`,
      );
      if (sequence === this.loadSequence && !this.disposed) {
        this.callbacks.onError(viewerError);
      }
      throw viewerError;
    }

    const buffer = await response.arrayBuffer();
    if (sequence !== this.loadSequence || this.disposed) {
      throw new StudioViewerError("load-failed", "superseded load request");
    }

    return this.mountGlbBuffer(buffer, sourceLabel, sequence);
  }

  async loadFile(file: File): Promise<StudioModelStats> {
    if (this.disposed) {
      throw new StudioViewerError("load-failed", "viewer is disposed");
    }
    this.abortInFlight();
    const sequence = ++this.loadSequence;
    const buffer = await file.arrayBuffer();
    if (sequence !== this.loadSequence || this.disposed) {
      throw new StudioViewerError("load-failed", "superseded file load");
    }
    return this.mountGlbBuffer(buffer, file.name, sequence);
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.abortInFlight();
    if (this.frameId !== null) {
      window.cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener("webglcontextlost", this.handleContextLost);

    if (this.activeModel !== null) {
      this.scene.remove(this.activeModel);
      disposeObjectTree(this.activeModel);
      this.activeModel = null;
    }

    this.scene.remove(this.pedestalMesh);
    this.pedestalMesh.geometry.dispose();
    this.pedestalMaterial.dispose();

    this.scene.remove(this.ringMesh);
    this.ringMesh.geometry.dispose();
    this.ringMaterial.dispose();

    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private abortInFlight(): void {
    if (this.activeAbort !== null) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
  }

  private async mountGlbBuffer(
    buffer: ArrayBuffer,
    sourceLabel: string,
    sequence: number,
  ): Promise<StudioModelStats> {
    if (!isValidGlbBuffer(buffer)) {
      const error = new StudioViewerError(
        "invalid-glb",
        `file ${sourceLabel} does not have a valid glTF 2.0 binary header`,
      );
      this.callbacks.onError(error);
      throw error;
    }

    let gltf;
    try {
      gltf = await this.loader.parseAsync(buffer, "");
    } catch (error) {
      const message = error instanceof Error ? error.message : "GLB parse failure";
      const viewerError = new StudioViewerError("load-failed", message);
      if (sequence === this.loadSequence && !this.disposed) {
        this.callbacks.onError(viewerError);
      }
      throw viewerError;
    }

    if (sequence !== this.loadSequence || this.disposed) {
      disposeObjectTree(gltf.scene);
      throw new StudioViewerError("load-failed", "superseded GLB mount");
    }

    if (this.activeModel !== null) {
      this.scene.remove(this.activeModel);
      disposeObjectTree(this.activeModel);
      this.activeModel = null;
    }

    const modelRoot = new THREE.Group();
    const content = gltf.scene;
    content.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
      if (node instanceof THREE.SkinnedMesh) {
        node.frustumCulled = false;
      }
    });
    content.updateMatrixWorld(true);

    const rawBox = new THREE.Box3().setFromObject(content);
    const rawSize = new THREE.Vector3();
    const rawCenter = new THREE.Vector3();
    if (rawBox.isEmpty()) {
      rawSize.set(1, 1, 1);
      rawCenter.set(0, 0.5, 0);
    } else {
      rawBox.getSize(rawSize);
      rawBox.getCenter(rawCenter);
    }

    const dominantExtent = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
    const scale = TARGET_DISPLAY_HEIGHT / dominantExtent;

    const holder = new THREE.Group();
    holder.add(content);
    holder.scale.setScalar(scale);
    holder.position.set(
      -rawCenter.x * scale,
      -rawBox.min.y * scale,
      -rawCenter.z * scale,
    );
    modelRoot.add(holder);
    // Built-in OpenCampus GLBs face local -Z (Unity convention); rotate 180 deg so they face the +Z showcase camera.
    modelRoot.rotation.y = Math.PI;
    this.scene.add(modelRoot);
    this.activeModel = modelRoot;

    const fittedBox = new THREE.Box3().setFromObject(modelRoot);
    const fittedSize = new THREE.Vector3();
    const fittedCenter = new THREE.Vector3();
    fittedBox.getSize(fittedSize);
    fittedBox.getCenter(fittedCenter);

    const sphere = new THREE.Sphere();
    fittedBox.getBoundingSphere(sphere);
    const radius = Math.max(sphere.radius, 0.45);
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const fitDistance = (radius / Math.sin(fovRad / 2)) * 1.32;

    this.defaultTarget.set(0, Math.max(fittedCenter.y, 0.35), 0);
    this.defaultCameraPosition.set(
      fitDistance * 0.42,
      this.defaultTarget.y + fitDistance * 0.32,
      fitDistance * 0.88,
    );
    this.resetCamera();

    const { meshCount, triangleCount } = measureObject(content);
    const stats: StudioModelStats = {
      triangleCount,
      meshCount,
      rawWidth: rawSize.x,
      rawHeight: rawSize.y,
      rawDepth: rawSize.z,
      normalizedHeight: fittedSize.y,
      sourceLabel,
    };
    this.callbacks.onStats(stats);
    return stats;
  }

  private tick = (): void => {
    if (this.disposed) {
      return;
    }
    this.frameId = window.requestAnimationFrame(this.tick);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}
