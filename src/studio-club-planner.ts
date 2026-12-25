/**
 * Interactive <div> 3D Club Studio Room floorplan designer, live Three.js 3D diorama
 * bridge, and Unity ClubLayoutFile (studio_layout.json) importer/exporter. Owns the
 * 10.0m x 8.4m top-down architectural floorplan canvas, pointer dragging, keyboard
 * nudging, instant room presets, strict JSON boundary parsing, and JSON serialization.
 * Adjacent modules: studio-club-preview renders the live 3D room diorama; studio-catalog
 * defines model keys; studio-page mounts this section.
 */
import type { ClubPlannerCopy, StudioCopy } from "./copy";
import { el } from "./dom";
import type { ClubFurnitureId, StudioModelCopyKey } from "./studio-catalog";
import { StudioClubDioramaViewer } from "./studio-club-preview";
import type { StudioLightingMode } from "./studio-viewer";

export type NumericBounds = {
  readonly min: number;
  readonly max: number;
};

export const CLUB_ROOM_WIDTH_METERS = 10.0;
export const CLUB_ROOM_DEPTH_METERS = 8.4;
export const CLUB_X_BOUNDS: NumericBounds = { min: -4.3, max: 4.3 };
export const CLUB_Z_BOUNDS: NumericBounds = { min: -3.6, max: 3.6 };
export const CLUB_SCALE_BOUNDS: NumericBounds = { min: 0.7, max: 1.8 };
export const CLUB_ROTATION_STEP_DEGREES = 45;
export const CLUB_MAX_PLACED_ITEMS = 24;

const POSITION_SNAP_METERS = 0.05;
const SCALE_SNAP_STEP = 0.05;
const KEYBOARD_NUDGE_METERS = 0.2;
const KEYBOARD_FINE_NUDGE_METERS = 0.05;

export type ClubFurnitureShape =
  | "sofa"
  | "bookshelf"
  | "table"
  | "plant"
  | "lantern"
  | "statue"
  | "bench"
  | "figure";

export type ClubFurnitureSpec = {
  readonly itemId: ClubFurnitureId;
  readonly studioModelId: StudioModelCopyKey;
  readonly shape: ClubFurnitureShape;
  readonly footprintWidthMeters: number;
  readonly footprintDepthMeters: number;
  readonly defaultScale: number;
  readonly code: string;
};

export const CLUB_FURNITURE_SPECS: readonly ClubFurnitureSpec[] = [
  {
    itemId: "prop.club_sofa",
    studioModelId: "prop_club_sofa",
    shape: "sofa",
    footprintWidthMeters: 1.92,
    footprintDepthMeters: 0.92,
    defaultScale: 1.0,
    code: "SF",
  },
  {
    itemId: "prop.club_bookshelf",
    studioModelId: "prop_club_bookshelf",
    shape: "bookshelf",
    footprintWidthMeters: 1.36,
    footprintDepthMeters: 0.56,
    defaultScale: 1.0,
    code: "BK",
  },
  {
    itemId: "prop.retro_coffee_table",
    studioModelId: "prop_retro_coffee_table",
    shape: "table",
    footprintWidthMeters: 1.0,
    footprintDepthMeters: 1.0,
    defaultScale: 1.0,
    code: "TB",
  },
  {
    itemId: "prop.potted_plant",
    studioModelId: "prop_potted_plant",
    shape: "plant",
    footprintWidthMeters: 0.72,
    footprintDepthMeters: 0.72,
    defaultScale: 1.0,
    code: "PL",
  },
  {
    itemId: "prop.sakura_lantern",
    studioModelId: "prop_sakura_lantern",
    shape: "lantern",
    footprintWidthMeters: 0.74,
    footprintDepthMeters: 0.74,
    defaultScale: 1.0,
    code: "LT",
  },
  {
    itemId: "prop.naiwa_martial",
    studioModelId: "prop_naiwa_martial",
    shape: "statue",
    footprintWidthMeters: 0.96,
    footprintDepthMeters: 0.96,
    defaultScale: 1.0,
    code: "KF",
  },
  {
    itemId: "prop.naiwa_sword_seal",
    studioModelId: "prop_naiwa_sword_seal",
    shape: "statue",
    footprintWidthMeters: 1.02,
    footprintDepthMeters: 1.02,
    defaultScale: 1.0,
    code: "SW",
  },
  {
    itemId: "prop.naiwa_panic",
    studioModelId: "prop_naiwa_panic",
    shape: "statue",
    footprintWidthMeters: 1.02,
    footprintDepthMeters: 1.02,
    defaultScale: 1.0,
    code: "PN",
  },
  {
    itemId: "prop.campus_bench",
    studioModelId: "prop_campus_bench",
    shape: "bench",
    footprintWidthMeters: 1.68,
    footprintDepthMeters: 0.68,
    defaultScale: 1.0,
    code: "BN",
  },
  {
    itemId: "prop.orange_cat_figure",
    studioModelId: "cat_orange",
    shape: "figure",
    footprintWidthMeters: 0.88,
    footprintDepthMeters: 0.88,
    defaultScale: 1.0,
    code: "CT",
  },
];

export function findClubFurnitureSpec(itemId: ClubFurnitureId): ClubFurnitureSpec {
  const found = CLUB_FURNITURE_SPECS.find((entry) => entry.itemId === itemId);
  if (found !== undefined) {
    return found;
  }
  const fallback = CLUB_FURNITURE_SPECS[0];
  if (fallback === undefined) {
    throw new Error("club furniture catalog is empty");
  }
  return fallback;
}

export type ClubPresetId = "naiwa_gallery" | "cozy_lounge";

export type ClubActiveThemeId = ClubPresetId | "empty" | "custom";

export type ClubPlacedItem = {
  readonly instanceId: string;
  readonly itemId: ClubFurnitureId;
  x: number;
  z: number;
  yawDegrees: number;
  scale: number;
};

export type ClubPlannerState = {
  activeThemeId: ClubActiveThemeId;
  items: ClubPlacedItem[];
  selectedInstanceId: string | null;
  nextSequence: number;
  showJson: boolean;
};

type PresetSeedItem = {
  readonly itemId: ClubFurnitureId;
  readonly x: number;
  readonly z: number;
  readonly yawDegrees: number;
  readonly scale: number;
};

const PRESET_SEEDS: Readonly<Record<ClubPresetId, readonly PresetSeedItem[]>> = {
  naiwa_gallery: [
    { itemId: "prop.club_sofa", x: 0.0, z: 1.2, yawDegrees: 0, scale: 1.0 },
    { itemId: "prop.retro_coffee_table", x: 0.0, z: -0.05, yawDegrees: 0, scale: 1.05 },
    { itemId: "prop.club_bookshelf", x: -3.65, z: 2.5, yawDegrees: 332, scale: 1.05 },
    { itemId: "prop.potted_plant", x: -3.9, z: -1.5, yawDegrees: 318, scale: 1.0 },
    { itemId: "prop.potted_plant", x: 3.8, z: 2.5, yawDegrees: 32, scale: 1.05 },
    { itemId: "prop.sakura_lantern", x: 2.25, z: 1.4, yawDegrees: 22, scale: 1.0 },
    { itemId: "prop.naiwa_martial", x: -1.7, z: 2.65, yawDegrees: 342, scale: 1.1 },
    { itemId: "prop.naiwa_sword_seal", x: 1.7, z: 2.65, yawDegrees: 18, scale: 1.1 },
    { itemId: "prop.naiwa_panic", x: -2.15, z: 0.45, yawDegrees: 332, scale: 1.05 },
  ],
  cozy_lounge: [
    { itemId: "prop.club_sofa", x: 0.1, z: 1.3, yawDegrees: 0, scale: 1.0 },
    { itemId: "prop.retro_coffee_table", x: 0.1, z: 0.05, yawDegrees: 12, scale: 1.05 },
    { itemId: "prop.campus_bench", x: -1.9, z: 0.05, yawDegrees: 270, scale: 1.0 },
    { itemId: "prop.club_bookshelf", x: 3.5, z: 2.45, yawDegrees: 28, scale: 1.05 },
    { itemId: "prop.orange_cat_figure", x: 1.45, z: 0.25, yawDegrees: 38, scale: 1.0 },
    { itemId: "prop.sakura_lantern", x: -2.1, z: 1.55, yawDegrees: 336, scale: 1.0 },
    { itemId: "prop.potted_plant", x: -3.85, z: 2.5, yawDegrees: 324, scale: 1.05 },
  ],
};

const SPAWN_OFFSETS: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [0.65, -0.45],
  [-0.65, 0.45],
  [0.65, 0.55],
  [-0.65, -0.55],
  [1.25, 0.0],
  [-1.25, 0.0],
  [0.0, -0.95],
];

export function clampAndSnap(
  value: number,
  bounds: NumericBounds,
  step: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const clamped = Math.min(bounds.max, Math.max(bounds.min, value));
  const snapped = Math.round(clamped / step) * step;
  return Math.round(snapped * 100) / 100;
}

export function normalizeYawDegrees(yawDegrees: number): number {
  if (!Number.isFinite(yawDegrees)) {
    return 0;
  }
  const mod = ((Math.round(yawDegrees) % 360) + 360) % 360;
  return mod;
}

function formatInstanceId(sequence: number): string {
  return `club_item_${String(sequence).padStart(2, "0")}`;
}

export function applyClubPreset(
  state: ClubPlannerState,
  presetId: ClubPresetId,
): void {
  const seeds = PRESET_SEEDS[presetId];
  let seq = 1;
  const items: ClubPlacedItem[] = seeds.map((seed) => {
    const instanceId = formatInstanceId(seq);
    seq += 1;
    return {
      instanceId,
      itemId: seed.itemId,
      x: clampAndSnap(seed.x, CLUB_X_BOUNDS, POSITION_SNAP_METERS),
      z: clampAndSnap(seed.z, CLUB_Z_BOUNDS, POSITION_SNAP_METERS),
      yawDegrees: normalizeYawDegrees(seed.yawDegrees),
      scale: clampAndSnap(seed.scale, CLUB_SCALE_BOUNDS, SCALE_SNAP_STEP),
    };
  });
  state.activeThemeId = presetId;
  state.items = items;
  const first = items[0];
  state.selectedInstanceId = first !== undefined ? first.instanceId : null;
  state.nextSequence = seq;
}

export function clearClubRoom(state: ClubPlannerState): void {
  state.activeThemeId = "empty";
  state.items = [];
  state.selectedInstanceId = null;
}

export function createInitialClubPlannerState(): ClubPlannerState {
  const state: ClubPlannerState = {
    activeThemeId: "naiwa_gallery",
    items: [],
    selectedInstanceId: null,
    nextSequence: 1,
    showJson: false,
  };
  applyClubPreset(state, "naiwa_gallery");
  return state;
}

export type ClubLayoutVector3 = {
  readonly x: number;
  readonly y: 0;
  readonly z: number;
};

export type ClubLayoutItemRecord = {
  readonly instanceId: string;
  readonly itemId: ClubFurnitureId;
  readonly displayName: string;
  readonly isDiy: false;
  readonly diyGlbAbsolutePath: "";
  readonly localPosition: ClubLayoutVector3;
  readonly yawDegrees: number;
  readonly scale: number;
};

export type ClubLayoutFile = {
  readonly schemaVersion: 1;
  readonly activeThemeId: ClubActiveThemeId;
  readonly items: readonly ClubLayoutItemRecord[];
};

export function buildClubLayoutFile(
  state: ClubPlannerState,
  furnitureNames: Readonly<Record<ClubFurnitureId, string>>,
): ClubLayoutFile {
  return {
    schemaVersion: 1,
    activeThemeId: state.activeThemeId,
    items: state.items.map((item) => ({
      instanceId: item.instanceId,
      itemId: item.itemId,
      displayName: furnitureNames[item.itemId],
      isDiy: false,
      diyGlbAbsolutePath: "",
      localPosition: {
        x: clampAndSnap(item.x, CLUB_X_BOUNDS, POSITION_SNAP_METERS),
        y: 0,
        z: clampAndSnap(item.z, CLUB_Z_BOUNDS, POSITION_SNAP_METERS),
      },
      yawDegrees: normalizeYawDegrees(item.yawDegrees),
      scale: clampAndSnap(item.scale, CLUB_SCALE_BOUNDS, SCALE_SNAP_STEP),
    })),
  };
}

export function buildClubLayoutJson(
  state: ClubPlannerState,
  furnitureNames: Readonly<Record<ClubFurnitureId, string>>,
): string {
  return `${JSON.stringify(buildClubLayoutFile(state, furnitureNames), null, 2)}\n`;
}

export type ClubLayoutImportErrorReason =
  | "invalid-json"
  | "invalid-schema"
  | "no-valid-items";

export type ClubLayoutImportResult =
  | {
      readonly ok: true;
      readonly activeThemeId: ClubActiveThemeId;
      readonly items: readonly ClubPlacedItem[];
      readonly skippedCount: number;
    }
  | {
      readonly ok: false;
      readonly reason: ClubLayoutImportErrorReason;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isClubFurnitureId(value: unknown): value is ClubFurnitureId {
  switch (value) {
    case "prop.club_sofa":
    case "prop.club_bookshelf":
    case "prop.retro_coffee_table":
    case "prop.potted_plant":
    case "prop.sakura_lantern":
    case "prop.naiwa_martial":
    case "prop.naiwa_sword_seal":
    case "prop.naiwa_panic":
    case "prop.campus_bench":
    case "prop.orange_cat_figure":
      return true;
    default:
      return false;
  }
}

function isClubActiveThemeId(value: unknown): value is ClubActiveThemeId {
  return (
    value === "naiwa_gallery" ||
    value === "cozy_lounge" ||
    value === "empty" ||
    value === "custom"
  );
}

function computeNextSequence(items: readonly ClubPlacedItem[]): number {
  let maxSeq = items.length;
  for (const item of items) {
    const match = /^club_item_(\d+)$/.exec(item.instanceId);
    const digits = match?.[1];
    if (digits !== undefined) {
      const parsed = Number.parseInt(digits, 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return maxSeq + 1;
}

export function parseClubLayoutJson(rawText: string): ClubLayoutImportResult {
  let parsed: unknown;
  try {
    const normalizedText = rawText.startsWith("\uFEFF")
      ? rawText.slice(1)
      : rawText;
    parsed = JSON.parse(normalizedText);
  } catch {
    return { ok: false, reason: "invalid-json" };
  }

  if (!isRecord(parsed)) {
    return { ok: false, reason: "invalid-schema" };
  }
  if (parsed["schemaVersion"] !== 1) {
    return { ok: false, reason: "invalid-schema" };
  }
  const rawItems = parsed["items"];
  if (!Array.isArray(rawItems)) {
    return { ok: false, reason: "invalid-schema" };
  }

  const activeThemeId: ClubActiveThemeId = isClubActiveThemeId(
    parsed["activeThemeId"],
  )
    ? parsed["activeThemeId"]
    : "custom";

  const validItems: ClubPlacedItem[] = [];
  const usedIds = new Set<string>();
  let skippedCount = 0;
  let seq = 1;

  for (const entry of rawItems) {
    if (!isRecord(entry)) {
      skippedCount += 1;
      continue;
    }
    if (entry["isDiy"] === true) {
      skippedCount += 1;
      continue;
    }
    const itemId = entry["itemId"];
    if (!isClubFurnitureId(itemId)) {
      skippedCount += 1;
      continue;
    }
    const localPos = entry["localPosition"];
    if (!isRecord(localPos)) {
      skippedCount += 1;
      continue;
    }
    const rawX = localPos["x"];
    const rawZ = localPos["z"];
    if (
      typeof rawX !== "number" ||
      !Number.isFinite(rawX) ||
      typeof rawZ !== "number" ||
      !Number.isFinite(rawZ)
    ) {
      skippedCount += 1;
      continue;
    }
    if (validItems.length >= CLUB_MAX_PLACED_ITEMS) {
      skippedCount += 1;
      continue;
    }

    const spec = findClubFurnitureSpec(itemId);
    const rawYaw = entry["yawDegrees"];
    const yawDegrees =
      typeof rawYaw === "number" && Number.isFinite(rawYaw)
        ? normalizeYawDegrees(rawYaw)
        : 0;
    const rawScale = entry["scale"];
    const scale =
      typeof rawScale === "number" && Number.isFinite(rawScale)
        ? clampAndSnap(rawScale, CLUB_SCALE_BOUNDS, SCALE_SNAP_STEP)
        : spec.defaultScale;

    const rawId = entry["instanceId"];
    let instanceId =
      typeof rawId === "string" && rawId.trim().length > 0
        ? rawId.trim()
        : formatInstanceId(seq);
    while (usedIds.has(instanceId)) {
      seq += 1;
      instanceId = formatInstanceId(seq);
    }
    usedIds.add(instanceId);
    seq += 1;

    validItems.push({
      instanceId,
      itemId,
      x: clampAndSnap(rawX, CLUB_X_BOUNDS, POSITION_SNAP_METERS),
      z: clampAndSnap(rawZ, CLUB_Z_BOUNDS, POSITION_SNAP_METERS),
      yawDegrees,
      scale,
    });
  }

  if (validItems.length === 0) {
    return { ok: false, reason: "no-valid-items" };
  }

  return {
    ok: true,
    activeThemeId,
    items: validItems,
    skippedCount,
  };
}

function roomMetersToLeftPercent(xMeters: number): number {
  const halfWidth = CLUB_ROOM_WIDTH_METERS / 2;
  return ((xMeters + halfWidth) / CLUB_ROOM_WIDTH_METERS) * 100;
}

function roomMetersToTopPercent(zMeters: number): number {
  const halfDepth = CLUB_ROOM_DEPTH_METERS / 2;
  return ((halfDepth - zMeters) / CLUB_ROOM_DEPTH_METERS) * 100;
}

function clientPointToRoomMeters(
  rect: DOMRect,
  clientX: number,
  clientY: number,
): { readonly x: number; readonly z: number } {
  const safeWidth = Math.max(rect.width, 1);
  const safeHeight = Math.max(rect.height, 1);
  const ratioX = (clientX - rect.left) / safeWidth;
  const ratioY = (clientY - rect.top) / safeHeight;
  const halfWidth = CLUB_ROOM_WIDTH_METERS / 2;
  const halfDepth = CLUB_ROOM_DEPTH_METERS / 2;
  return {
    x: ratioX * CLUB_ROOM_WIDTH_METERS - halfWidth,
    z: halfDepth - ratioY * CLUB_ROOM_DEPTH_METERS,
  };
}

export type ClubPlannerCallbacks = {
  readonly onPreviewModelInStage: (modelId: StudioModelCopyKey) => void;
  readonly onCopyText: (text: string, noticeNode: HTMLElement) => void;
  readonly onDioramaSettled?: () => void;
};

export type ClubPlannerHandle = {
  readonly element: HTMLElement;
  readonly setLighting: (mode: StudioLightingMode) => void;
  readonly captureDioramaSnapshot: (
    width: number,
    height: number,
  ) => HTMLCanvasElement | null;
  readonly dispose: () => void;
};

type TokenDomHandle = {
  readonly root: HTMLButtonElement;
  readonly body: HTMLElement;
  readonly yawBadge: HTMLElement;
};

export function renderClubPlannerSection(
  studioCopy: StudioCopy,
  state: ClubPlannerState,
  initialLighting: StudioLightingMode,
  callbacks: ClubPlannerCallbacks,
): ClubPlannerHandle {
  const c: ClubPlannerCopy = studioCopy.club;
  let dioramaViewer: StudioClubDioramaViewer | null = null;
  let disposed = false;

  const section = el("section", "block studio-section");
  const title = el("h2");
  title.textContent = c.title;
  const lead = el("p", "lead");
  lead.textContent = c.lead;

  // Top bar: Instant room presets + Clear + Placed item counter
  const presetToolbar = el("div", "club-preset-toolbar");
  const presetGroup = el("div", "studio-control-group");
  presetGroup.setAttribute("role", "group");
  presetGroup.setAttribute("aria-label", c.presetsLabel);

  const presetLabel = el("span", "studio-control-label");
  presetLabel.textContent = c.presetsLabel;

  const galleryPresetBtn = el("button", "studio-chip");
  galleryPresetBtn.type = "button";
  galleryPresetBtn.textContent = c.presetGallery;

  const teahousePresetBtn = el("button", "studio-chip");
  teahousePresetBtn.type = "button";
  teahousePresetBtn.textContent = c.presetTeahouse;

  const clearRoomBtn = el("button", "studio-chip");
  clearRoomBtn.type = "button";
  clearRoomBtn.textContent = c.clearRoom;

  presetGroup.append(presetLabel, galleryPresetBtn, teahousePresetBtn, clearRoomBtn);

  const roomMetaGroup = el("div", "club-meta-strip");
  const themeStatusBadge = el("span", "club-theme-badge");
  const countBadge = el("span", "club-count-badge");
  roomMetaGroup.append(themeStatusBadge, countBadge);

  presetToolbar.append(presetGroup, roomMetaGroup);

  // Furniture Palette Chips (10 items)
  const paletteWrap = el("div", "club-palette-wrap");
  const paletteHeading = el("h3", "club-subheading");
  paletteHeading.textContent = c.paletteLabel;
  const paletteRow = el("div", "club-palette-grid");
  const paletteButtons = new Map<ClubFurnitureId, HTMLButtonElement>();

  const limitNotice = el("p", "studio-field-hint error");
  limitNotice.setAttribute("aria-live", "polite");
  limitNotice.hidden = true;

  paletteWrap.append(paletteHeading, paletteRow, limitNotice);

  // Main 2-Column Workspace: Live 3D Club Room Diorama + 2D Architectural <div> Floorplan
  const plannerGrid = el("div", "studio-club-grid");

  // Left Column: Live Three.js 3D Club Studio Room Diorama
  const dioramaPanel = el("div", "club-diorama-panel");
  const dioramaHeader = el("div", "club-diorama-header");
  const dioramaTitleGroup = el("div", "club-diorama-title-group");
  const dioramaTitleBadge = el("span", "club-dim-badge");
  dioramaTitleBadge.textContent = c.dioramaTitle;
  const dioramaStatusBadge = el("span", "club-diorama-status");
  dioramaStatusBadge.setAttribute("role", "status");
  dioramaStatusBadge.setAttribute("aria-live", "polite");
  dioramaStatusBadge.hidden = true;
  dioramaTitleGroup.append(dioramaTitleBadge, dioramaStatusBadge);

  const dioramaResetBtn = el("button", "studio-chip club-diorama-reset");
  dioramaResetBtn.type = "button";
  dioramaResetBtn.textContent = c.dioramaResetView;
  dioramaHeader.append(dioramaTitleGroup, dioramaResetBtn);

  const dioramaStage = el("div", "club-diorama-stage");
  const dioramaViewport = el("div", "club-diorama-viewport");
  dioramaViewport.setAttribute("role", "region");
  dioramaViewport.setAttribute("aria-label", c.dioramaTitle);

  const dioramaErrorBanner = el("div", "studio-stage-error");
  dioramaErrorBanner.setAttribute("role", "alert");
  dioramaErrorBanner.hidden = true;
  const dioramaErrorText = el("p");
  dioramaErrorText.textContent = c.dioramaError;
  dioramaErrorBanner.append(dioramaErrorText);

  const dioramaHint = el("p", "club-diorama-hint");
  dioramaHint.textContent = c.dioramaHint;

  dioramaStage.append(dioramaViewport, dioramaErrorBanner, dioramaHint);
  dioramaPanel.append(dioramaHeader, dioramaStage);

  // Right Column: 10.0m x 8.4m Architectural Floorplan Canvas
  const floorColumn = el("div", "club-floor-column");
  const floorHeader = el("div", "club-floor-header");
  const dimBadge = el("span", "club-dim-badge");
  dimBadge.textContent = c.roomDimensionsBadge;
  const boundsNote = el("span", "club-bounds-note");
  boundsNote.textContent = c.roomBoundsHint;
  floorHeader.append(dimBadge, boundsNote);

  const roomFrame = el("div", "club-room-frame");
  const roomCanvas = el("div", "club-room-canvas");
  roomCanvas.setAttribute("role", "region");
  roomCanvas.setAttribute("aria-label", c.roomDimensionsBadge);

  // Semantic architectural <div> landmarks inside the 10.0m x 8.4m room
  const oakGridLayer = el("div", "club-oak-grid");
  oakGridLayer.setAttribute("aria-hidden", "true");

  const westSunbeam = el("div", "club-sunbeam club-sunbeam-west");
  westSunbeam.setAttribute("aria-hidden", "true");
  const southSunbeam = el("div", "club-sunbeam club-sunbeam-south");
  southSunbeam.setAttribute("aria-hidden", "true");

  const northStage = el("div", "club-zone-stage");
  const northStageLabel = el("span", "club-zone-label");
  northStageLabel.textContent = c.zoneNorthStage;
  northStage.append(northStageLabel);

  const centerRug = el("div", "club-zone-rug");
  const centerRugLabel = el("span", "club-zone-label");
  centerRugLabel.textContent = c.zoneCenterRug;
  centerRug.append(centerRugLabel);

  const westWindow = el("div", "club-window-marker club-window-west");
  const westWindowLabel = el("span", "club-window-label");
  westWindowLabel.textContent = c.zoneWestWindow;
  westWindow.append(westWindowLabel);

  const southWindow = el("div", "club-window-marker club-window-south");
  const southWindowLabel = el("span", "club-window-label");
  southWindowLabel.textContent = c.zoneSouthWindow;
  southWindow.append(southWindowLabel);

  const eastDoor = el("div", "club-door-marker");
  eastDoor.textContent = c.zoneEastDoor;

  const emptyOverlay = el("div", "club-empty-state");
  const emptyTitle = el("p", "club-empty-title");
  emptyTitle.textContent = c.emptyRoomTitle;
  const emptyHint = el("p", "club-empty-hint");
  emptyHint.textContent = c.emptyRoomHint;
  emptyOverlay.append(emptyTitle, emptyHint);

  const tokensLayer = el("div", "club-tokens-layer");

  roomCanvas.append(
    oakGridLayer,
    westSunbeam,
    southSunbeam,
    northStage,
    centerRug,
    westWindow,
    southWindow,
    eastDoor,
    emptyOverlay,
    tokensLayer,
  );
  roomFrame.append(roomCanvas);
  floorColumn.append(floorHeader, roomFrame);

  // Bottom 2-Column Controls: Selected Furniture Inspector + Round-Trip studio_layout.json Export/Import
  const controlsRow = el("div", "club-inspector-row");

  const inspectorCard = el("div", "studio-form club-inspector-card");
  const inspectorHeading = el("h3");
  inspectorHeading.textContent = c.inspectorTitle;

  const inspectorEmptyMsg = el("p", "note");
  inspectorEmptyMsg.textContent = c.inspectorEmpty;

  const inspectorBody = el("div", "club-inspector-body");
  const selectedBadgeRow = el("div", "club-selected-header");
  const selectedNameEl = el("strong", "club-selected-name");
  const selectedIdEl = el("span", "club-selected-id");
  selectedBadgeRow.append(selectedNameEl, selectedIdEl);

  const coordGrid = el("div", "club-coord-grid");

  const posXField = el("div", "studio-field");
  const posXLabel = el("label");
  posXLabel.htmlFor = "club-pos-x";
  posXLabel.textContent = c.fieldPosX;
  const posXInput = el("input");
  posXInput.id = "club-pos-x";
  posXInput.type = "number";
  posXInput.min = String(CLUB_X_BOUNDS.min);
  posXInput.max = String(CLUB_X_BOUNDS.max);
  posXInput.step = String(POSITION_SNAP_METERS);
  posXField.append(posXLabel, posXInput);

  const posZField = el("div", "studio-field");
  const posZLabel = el("label");
  posZLabel.htmlFor = "club-pos-z";
  posZLabel.textContent = c.fieldPosZ;
  const posZInput = el("input");
  posZInput.id = "club-pos-z";
  posZInput.type = "number";
  posZInput.min = String(CLUB_Z_BOUNDS.min);
  posZInput.max = String(CLUB_Z_BOUNDS.max);
  posZInput.step = String(POSITION_SNAP_METERS);
  posZField.append(posZLabel, posZInput);

  coordGrid.append(posXField, posZField);

  // Rotation row: current yaw readout + Rotate +45 deg button
  const rotationField = el("div", "studio-field");
  const rotationHeader = el("div", "club-slider-header");
  const rotationLabel = el("span", "club-field-title");
  rotationLabel.textContent = c.fieldRotation;
  const rotationValueEl = el("span", "club-readout");
  rotationHeader.append(rotationLabel, rotationValueEl);

  const rotateBtn = el("button", "action secondary club-inline-action");
  rotateBtn.type = "button";
  rotateBtn.textContent = c.rotatePlus45;
  rotationField.append(rotationHeader, rotateBtn);

  // Scale row: 0.7x .. 1.8x range slider
  const scaleField = el("div", "studio-field");
  const scaleHeader = el("div", "club-slider-header");
  const scaleLabel = el("label");
  scaleLabel.htmlFor = "club-scale-range";
  scaleLabel.textContent = c.fieldScale;
  const scaleValueEl = el("span", "club-readout");
  scaleHeader.append(scaleLabel, scaleValueEl);

  const scaleSlider = el("input", "club-range");
  scaleSlider.id = "club-scale-range";
  scaleSlider.type = "range";
  scaleSlider.min = String(CLUB_SCALE_BOUNDS.min);
  scaleSlider.max = String(CLUB_SCALE_BOUNDS.max);
  scaleSlider.step = String(SCALE_SNAP_STEP);
  scaleField.append(scaleHeader, scaleSlider);

  const itemActionRow = el("div", "club-item-actions");
  const preview3dBtn = el("button", "action secondary club-inline-action");
  preview3dBtn.type = "button";
  preview3dBtn.textContent = c.previewIn3d;

  const removeBtn = el("button", "action secondary club-inline-action club-danger-btn");
  removeBtn.type = "button";
  removeBtn.textContent = c.removeItem;
  itemActionRow.append(preview3dBtn, removeBtn);

  inspectorBody.append(
    selectedBadgeRow,
    coordGrid,
    rotationField,
    scaleField,
    itemActionRow,
  );
  inspectorCard.append(inspectorHeading, inspectorEmptyMsg, inspectorBody);

  // Export & Import Card: 1-Click studio_layout.json download, upload import, copy, and live JSON preview
  const exportCard = el("div", "studio-form club-export-card");
  const exportActions = el("div", "actions club-export-actions");

  const downloadLayoutBtn = el("button", "action");
  downloadLayoutBtn.type = "button";
  downloadLayoutBtn.textContent = c.downloadLayout;

  const importLayoutBtn = el("button", "action secondary");
  importLayoutBtn.type = "button";
  importLayoutBtn.textContent = c.importLayout;

  const importFileInput = el("input");
  importFileInput.id = "club-layout-import-file";
  importFileInput.type = "file";
  importFileInput.accept = ".json,application/json";
  importFileInput.hidden = true;

  const copyLayoutBtn = el("button", "action secondary");
  copyLayoutBtn.type = "button";
  copyLayoutBtn.textContent = c.copyLayout;

  const toggleJsonBtn = el("button", "action secondary");
  toggleJsonBtn.type = "button";
  toggleJsonBtn.textContent = state.showJson ? c.toggleJsonHide : c.toggleJsonShow;
  toggleJsonBtn.setAttribute("aria-expanded", state.showJson ? "true" : "false");

  exportActions.append(
    downloadLayoutBtn,
    importLayoutBtn,
    copyLayoutBtn,
    toggleJsonBtn,
  );

  const exportNotice = el("p", "studio-copy-notice");
  exportNotice.setAttribute("aria-live", "polite");

  const installNote = el("p", "note");
  installNote.textContent = c.installPathNote;

  const layoutPre = el("pre", "studio-code club-json-preview");
  layoutPre.hidden = !state.showJson;
  const layoutCode = el("code");
  layoutPre.append(layoutCode);

  exportCard.append(
    importFileInput,
    exportActions,
    exportNotice,
    installNote,
    layoutPre,
  );

  plannerGrid.append(dioramaPanel, floorColumn);
  controlsRow.append(inspectorCard, exportCard);
  section.append(
    title,
    lead,
    presetToolbar,
    paletteWrap,
    plannerGrid,
    controlsRow,
  );

  // =========================================================================
  // Token DOM Synchronization (in-place updates preserve pointer capture/focus)
  // =========================================================================
  const tokenHandles = new Map<string, TokenDomHandle>();

  const findSelectedItem = (): ClubPlacedItem | null => {
    if (state.selectedInstanceId === null) {
      return null;
    }
    const found = state.items.find(
      (entry) => entry.instanceId === state.selectedInstanceId,
    );
    return found !== undefined ? found : null;
  };

  const markCustomTheme = (): void => {
    state.activeThemeId = "custom";
  };

  const formatTokenAriaLabel = (item: ClubPlacedItem): string => {
    const label = c.furniture[item.itemId];
    return `${label} (${item.x.toFixed(2)}m, ${item.z.toFixed(2)}m, ${item.yawDegrees}° , ${item.scale.toFixed(2)}x)`;
  };

  const applyTokenGeometry = (
    handle: TokenDomHandle,
    item: ClubPlacedItem,
  ): void => {
    const spec = findClubFurnitureSpec(item.itemId);
    const widthPct =
      ((spec.footprintWidthMeters * item.scale) / CLUB_ROOM_WIDTH_METERS) * 100;
    const depthPct =
      ((spec.footprintDepthMeters * item.scale) / CLUB_ROOM_DEPTH_METERS) * 100;
    handle.root.style.left = `${roomMetersToLeftPercent(item.x).toFixed(2)}%`;
    handle.root.style.top = `${roomMetersToTopPercent(item.z).toFixed(2)}%`;
    handle.root.style.width = `${widthPct.toFixed(2)}%`;
    handle.root.style.height = `${depthPct.toFixed(2)}%`;
    handle.body.style.transform = `rotate(${item.yawDegrees}deg)`;
    handle.yawBadge.textContent = `${item.yawDegrees}°`;
    const isSelected = item.instanceId === state.selectedInstanceId;
    handle.root.setAttribute("aria-pressed", isSelected ? "true" : "false");
    handle.root.classList.toggle("selected", isSelected);
    handle.root.setAttribute("aria-label", formatTokenAriaLabel(item));
  };

  const syncSidebarAndHeader = (): void => {
    galleryPresetBtn.setAttribute(
      "aria-pressed",
      state.activeThemeId === "naiwa_gallery" ? "true" : "false",
    );
    teahousePresetBtn.setAttribute(
      "aria-pressed",
      state.activeThemeId === "cozy_lounge" ? "true" : "false",
    );
    clearRoomBtn.setAttribute(
      "aria-pressed",
      state.activeThemeId === "empty" && state.items.length === 0 ? "true" : "false",
    );

    if (state.activeThemeId === "naiwa_gallery") {
      themeStatusBadge.textContent = c.presetGallery;
    } else if (state.activeThemeId === "cozy_lounge") {
      themeStatusBadge.textContent = c.presetTeahouse;
    } else if (state.activeThemeId === "empty") {
      themeStatusBadge.textContent = c.clearRoom;
    } else {
      themeStatusBadge.textContent = c.presetCustomBadge;
    }

    countBadge.textContent = `${c.countLabel}: ${state.items.length} / ${CLUB_MAX_PLACED_ITEMS}`;
    emptyOverlay.hidden = state.items.length > 0;

    const atLimit = state.items.length >= CLUB_MAX_PLACED_ITEMS;
    limitNotice.hidden = !atLimit;
    limitNotice.textContent = atLimit ? c.limitReachedNotice : "";
    for (const [, btn] of paletteButtons) {
      btn.disabled = atLimit;
    }

    const selected = findSelectedItem();
    if (selected === null) {
      inspectorEmptyMsg.hidden = false;
      inspectorBody.hidden = true;
    } else {
      inspectorEmptyMsg.hidden = true;
      inspectorBody.hidden = false;
      selectedNameEl.textContent = c.furniture[selected.itemId];
      selectedIdEl.textContent = selected.instanceId;
      if (document.activeElement !== posXInput) {
        posXInput.value = selected.x.toFixed(2);
      }
      if (document.activeElement !== posZInput) {
        posZInput.value = selected.z.toFixed(2);
      }
      rotationValueEl.textContent = `${selected.yawDegrees}°`;
      scaleValueEl.textContent = `${selected.scale.toFixed(2)}x`;
      scaleSlider.value = String(selected.scale);
    }

    layoutCode.textContent = buildClubLayoutJson(state, c.furniture);
    dioramaViewer?.syncItems(state.items, state.selectedInstanceId);
  };

  const createTokenHandle = (item: ClubPlacedItem): TokenDomHandle => {
    const spec = findClubFurnitureSpec(item.itemId);
    const root = el("button", "club-token");
    root.type = "button";
    root.dataset["shape"] = spec.shape;

    const body = el("span", "club-token-footprint");
    body.setAttribute("aria-hidden", "true");
    const facingNotch = el("span", "club-token-facing");
    body.append(facingNotch);

    const caption = el("span", "club-token-caption");
    const nameSpan = el("span", "club-token-name");
    nameSpan.textContent = c.furniture[item.itemId];
    const yawBadge = el("span", "club-token-yaw");
    caption.append(nameSpan, yawBadge);

    root.append(body, caption);

    let dragPointerId: number | null = null;
    let dragOffsetX = 0;
    let dragOffsetZ = 0;

    root.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      event.stopPropagation();
      state.selectedInstanceId = item.instanceId;
      for (const placed of state.items) {
        const existing = tokenHandles.get(placed.instanceId);
        if (existing !== undefined) {
          applyTokenGeometry(existing, placed);
        }
      }
      syncSidebarAndHeader();

      const rect = roomCanvas.getBoundingClientRect();
      const pointerPos = clientPointToRoomMeters(rect, event.clientX, event.clientY);
      dragPointerId = event.pointerId;
      dragOffsetX = item.x - pointerPos.x;
      dragOffsetZ = item.z - pointerPos.z;
      root.classList.add("dragging");
      root.setPointerCapture(event.pointerId);
    });

    root.addEventListener("pointermove", (event) => {
      if (dragPointerId !== event.pointerId) {
        return;
      }
      const rect = roomCanvas.getBoundingClientRect();
      const pointerPos = clientPointToRoomMeters(rect, event.clientX, event.clientY);
      const nextX = clampAndSnap(
        pointerPos.x + dragOffsetX,
        CLUB_X_BOUNDS,
        POSITION_SNAP_METERS,
      );
      const nextZ = clampAndSnap(
        pointerPos.z + dragOffsetZ,
        CLUB_Z_BOUNDS,
        POSITION_SNAP_METERS,
      );
      if (nextX !== item.x || nextZ !== item.z) {
        item.x = nextX;
        item.z = nextZ;
        markCustomTheme();
        const currentHandle = tokenHandles.get(item.instanceId);
        if (currentHandle !== undefined) {
          applyTokenGeometry(currentHandle, item);
        }
        syncSidebarAndHeader();
      }
    });

    const finishDrag = (event: PointerEvent): void => {
      if (dragPointerId !== event.pointerId) {
        return;
      }
      dragPointerId = null;
      root.classList.remove("dragging");
      if (root.hasPointerCapture(event.pointerId)) {
        root.releasePointerCapture(event.pointerId);
      }
    };

    root.addEventListener("pointerup", finishDrag);
    root.addEventListener("pointercancel", finishDrag);

    root.addEventListener("click", () => {
      state.selectedInstanceId = item.instanceId;
      for (const placed of state.items) {
        const existing = tokenHandles.get(placed.instanceId);
        if (existing !== undefined) {
          applyTokenGeometry(existing, placed);
        }
      }
      syncSidebarAndHeader();
    });

    root.addEventListener("keydown", (event) => {
      const step = event.shiftKey
        ? KEYBOARD_FINE_NUDGE_METERS
        : KEYBOARD_NUDGE_METERS;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        item.x = clampAndSnap(item.x - step, CLUB_X_BOUNDS, POSITION_SNAP_METERS);
        markCustomTheme();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        item.x = clampAndSnap(item.x + step, CLUB_X_BOUNDS, POSITION_SNAP_METERS);
        markCustomTheme();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        item.z = clampAndSnap(item.z + step, CLUB_Z_BOUNDS, POSITION_SNAP_METERS);
        markCustomTheme();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        item.z = clampAndSnap(item.z - step, CLUB_Z_BOUNDS, POSITION_SNAP_METERS);
        markCustomTheme();
      } else if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        item.yawDegrees = normalizeYawDegrees(
          item.yawDegrees + CLUB_ROTATION_STEP_DEGREES,
        );
        markCustomTheme();
      } else if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        removeItemById(item.instanceId);
        return;
      } else {
        return;
      }
      const currentHandle = tokenHandles.get(item.instanceId);
      if (currentHandle !== undefined) {
        applyTokenGeometry(currentHandle, item);
      }
      syncSidebarAndHeader();
    });

    const handle: TokenDomHandle = { root, body, yawBadge };
    applyTokenGeometry(handle, item);
    return handle;
  };

  const rebuildTokensLayer = (): void => {
    tokenHandles.clear();
    tokensLayer.replaceChildren();
    for (const item of state.items) {
      const handle = createTokenHandle(item);
      tokenHandles.set(item.instanceId, handle);
      tokensLayer.append(handle.root);
    }
    syncSidebarAndHeader();
  };

  const removeItemById = (instanceId: string): void => {
    const index = state.items.findIndex((entry) => entry.instanceId === instanceId);
    if (index < 0) {
      return;
    }
    state.items.splice(index, 1);
    markCustomTheme();
    if (state.selectedInstanceId === instanceId) {
      const neighbor = state.items[Math.min(index, state.items.length - 1)];
      state.selectedInstanceId = neighbor !== undefined ? neighbor.instanceId : null;
    }
    rebuildTokensLayer();
  };

  // Build 10 Furniture Palette Chips
  for (const spec of CLUB_FURNITURE_SPECS) {
    const chip = el("button", "club-palette-chip");
    chip.type = "button";
    chip.dataset["shape"] = spec.shape;

    const codeSpan = el("span", "club-chip-code");
    codeSpan.textContent = spec.code;
    codeSpan.setAttribute("aria-hidden", "true");

    const nameSpan = el("span", "club-chip-label");
    nameSpan.textContent = c.furniture[spec.itemId];

    const plusSpan = el("span", "club-chip-plus");
    plusSpan.textContent = "+";
    plusSpan.setAttribute("aria-hidden", "true");

    chip.append(codeSpan, nameSpan, plusSpan);
    chip.addEventListener("click", () => {
      if (state.items.length >= CLUB_MAX_PLACED_ITEMS) {
        syncSidebarAndHeader();
        return;
      }
      const offsetPair =
        SPAWN_OFFSETS[state.items.length % SPAWN_OFFSETS.length] ?? [0, 0];
      const instanceId = formatInstanceId(state.nextSequence);
      state.nextSequence += 1;
      const newItem: ClubPlacedItem = {
        instanceId,
        itemId: spec.itemId,
        x: clampAndSnap(offsetPair[0], CLUB_X_BOUNDS, POSITION_SNAP_METERS),
        z: clampAndSnap(offsetPair[1], CLUB_Z_BOUNDS, POSITION_SNAP_METERS),
        yawDegrees: 0,
        scale: spec.defaultScale,
      };
      state.items.push(newItem);
      state.selectedInstanceId = instanceId;
      markCustomTheme();
      const handle = createTokenHandle(newItem);
      tokenHandles.set(instanceId, handle);
      tokensLayer.append(handle.root);
      for (const placed of state.items) {
        const existing = tokenHandles.get(placed.instanceId);
        if (existing !== undefined) {
          applyTokenGeometry(existing, placed);
        }
      }
      syncSidebarAndHeader();
      handle.root.focus();
    });

    paletteButtons.set(spec.itemId, chip);
    paletteRow.append(chip);
  }

  // Wire Preset & Clear Buttons
  galleryPresetBtn.addEventListener("click", () => {
    applyClubPreset(state, "naiwa_gallery");
    rebuildTokensLayer();
  });

  teahousePresetBtn.addEventListener("click", () => {
    applyClubPreset(state, "cozy_lounge");
    rebuildTokensLayer();
  });

  clearRoomBtn.addEventListener("click", () => {
    clearClubRoom(state);
    rebuildTokensLayer();
  });

  // Wire Selected Furniture Inspector Inputs
  posXInput.addEventListener("input", () => {
    const selected = findSelectedItem();
    const parsed = Number(posXInput.value);
    if (selected === null || !Number.isFinite(parsed)) {
      return;
    }
    selected.x = clampAndSnap(parsed, CLUB_X_BOUNDS, POSITION_SNAP_METERS);
    markCustomTheme();
    const handle = tokenHandles.get(selected.instanceId);
    if (handle !== undefined) {
      applyTokenGeometry(handle, selected);
    }
    syncSidebarAndHeader();
  });

  posXInput.addEventListener("change", () => {
    const selected = findSelectedItem();
    if (selected !== null) {
      posXInput.value = selected.x.toFixed(2);
    }
  });

  posZInput.addEventListener("input", () => {
    const selected = findSelectedItem();
    const parsed = Number(posZInput.value);
    if (selected === null || !Number.isFinite(parsed)) {
      return;
    }
    selected.z = clampAndSnap(parsed, CLUB_Z_BOUNDS, POSITION_SNAP_METERS);
    markCustomTheme();
    const handle = tokenHandles.get(selected.instanceId);
    if (handle !== undefined) {
      applyTokenGeometry(handle, selected);
    }
    syncSidebarAndHeader();
  });

  posZInput.addEventListener("change", () => {
    const selected = findSelectedItem();
    if (selected !== null) {
      posZInput.value = selected.z.toFixed(2);
    }
  });

  rotateBtn.addEventListener("click", () => {
    const selected = findSelectedItem();
    if (selected === null) {
      return;
    }
    selected.yawDegrees = normalizeYawDegrees(
      selected.yawDegrees + CLUB_ROTATION_STEP_DEGREES,
    );
    markCustomTheme();
    const handle = tokenHandles.get(selected.instanceId);
    if (handle !== undefined) {
      applyTokenGeometry(handle, selected);
    }
    syncSidebarAndHeader();
  });

  scaleSlider.addEventListener("input", () => {
    const selected = findSelectedItem();
    const parsed = Number(scaleSlider.value);
    if (selected === null || !Number.isFinite(parsed)) {
      return;
    }
    selected.scale = clampAndSnap(parsed, CLUB_SCALE_BOUNDS, SCALE_SNAP_STEP);
    markCustomTheme();
    const handle = tokenHandles.get(selected.instanceId);
    if (handle !== undefined) {
      applyTokenGeometry(handle, selected);
    }
    syncSidebarAndHeader();
  });

  preview3dBtn.addEventListener("click", () => {
    const selected = findSelectedItem();
    if (selected === null) {
      return;
    }
    const spec = findClubFurnitureSpec(selected.itemId);
    callbacks.onPreviewModelInStage(spec.studioModelId);
  });

  removeBtn.addEventListener("click", () => {
    const selected = findSelectedItem();
    if (selected === null) {
      return;
    }
    removeItemById(selected.instanceId);
  });

  // Wire 1-Click studio_layout.json Download, Import, Copy, & Toggle
  const setExportNotice = (message: string, isError: boolean): void => {
    exportNotice.textContent = message;
    exportNotice.classList.toggle("error", isError);
  };

  const handleImportFile = async (file: File): Promise<void> => {
    let rawText: string;
    try {
      rawText = await file.text();
    } catch {
      if (!disposed) {
        setExportNotice(c.importErrorInvalidJson, true);
      }
      return;
    }
    if (disposed) {
      return;
    }

    const parsed = parseClubLayoutJson(rawText);
    if (!parsed.ok) {
      const errorMessage =
        parsed.reason === "invalid-json"
          ? c.importErrorInvalidJson
          : parsed.reason === "invalid-schema"
            ? c.importErrorInvalidSchema
            : c.importErrorEmpty;
      setExportNotice(errorMessage, true);
      return;
    }

    state.activeThemeId = parsed.activeThemeId;
    state.items = parsed.items.map((item) => ({ ...item }));
    const first = state.items[0];
    state.selectedInstanceId = first !== undefined ? first.instanceId : null;
    state.nextSequence = computeNextSequence(state.items);
    rebuildTokensLayer();

    const baseMessage = c.importSuccess.replace(
      "{count}",
      String(state.items.length),
    );
    const noticeMessage =
      parsed.skippedCount > 0
        ? `${baseMessage}${c.importSkippedSuffix.replace("{skipped}", String(parsed.skippedCount))}`
        : baseMessage;
    setExportNotice(noticeMessage, false);
  };

  downloadLayoutBtn.addEventListener("click", () => {
    const json = buildClubLayoutJson(state, c.furniture);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = el("a");
    link.href = objectUrl;
    link.download = "studio_layout.json";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  });

  importLayoutBtn.addEventListener("click", () => {
    importFileInput.click();
  });

  importFileInput.addEventListener("change", () => {
    const file = importFileInput.files?.[0];
    if (file !== undefined) {
      void handleImportFile(file);
      importFileInput.value = "";
    }
  });

  copyLayoutBtn.addEventListener("click", () => {
    exportNotice.classList.remove("error");
    const json = buildClubLayoutJson(state, c.furniture);
    callbacks.onCopyText(json, exportNotice);
  });

  toggleJsonBtn.addEventListener("click", () => {
    state.showJson = !state.showJson;
    layoutPre.hidden = !state.showJson;
    toggleJsonBtn.textContent = state.showJson
      ? c.toggleJsonHide
      : c.toggleJsonShow;
    toggleJsonBtn.setAttribute("aria-expanded", state.showJson ? "true" : "false");
  });

  dioramaResetBtn.addEventListener("click", () => {
    dioramaViewer?.resetCamera();
  });

  const showDioramaFallback = (): void => {
    dioramaStatusBadge.hidden = true;
    dioramaViewport.hidden = true;
    dioramaErrorBanner.hidden = false;
    dioramaResetBtn.disabled = true;
  };

  try {
    dioramaViewer = new StudioClubDioramaViewer(
      dioramaViewport,
      initialLighting,
      {
        onPendingCountChange: (pendingCount) => {
          if (disposed) {
            return;
          }
          if (pendingCount > 0) {
            dioramaStatusBadge.textContent = c.dioramaLoading;
            dioramaStatusBadge.hidden = false;
          } else {
            dioramaStatusBadge.hidden = true;
            callbacks.onDioramaSettled?.();
          }
        },
        onError: (error) => {
          if (disposed) {
            return;
          }
          if (
            error.code === "context-lost" ||
            error.code === "webgl-unavailable"
          ) {
            showDioramaFallback();
          }
        },
      },
    );
  } catch (error) {
    dioramaViewer = null;
    if (error instanceof Error) {
      console.error(error.message);
    }
    showDioramaFallback();
  }

  rebuildTokensLayer();

  return {
    element: section,
    setLighting: (mode: StudioLightingMode): void => {
      dioramaViewer?.setLighting(mode);
    },
    captureDioramaSnapshot: (
      width: number,
      height: number,
    ): HTMLCanvasElement | null => {
      if (disposed || dioramaViewer === null) {
        return null;
      }
      return dioramaViewer.captureSnapshot(width, height);
    },
    dispose: (): void => {
      disposed = true;
      if (dioramaViewer !== null) {
        dioramaViewer.dispose();
        dioramaViewer = null;
      }
    },
  };
}
