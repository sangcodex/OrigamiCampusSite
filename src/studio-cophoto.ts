/**
 * Real-Person x 3D Naiwa Co-Photo Booth section for studio.html.
 * Performs 100% local in-browser HTML Canvas compositing combining a live webcam stream
 * or local portrait photo with transparent-alpha 3D Naiwa snapshots and the live 3D Club
 * Studio Room Diorama, exporting crisp 1600x1020 PNG keepsake postcards with zero uploads.
 * Adjacent modules: studio-viewer captures transparent 3D models; studio-club-planner
 * captures the 3D room diorama; studio-page mounts this section and triggers 3D refreshes.
 */
import type { CoPhotoCopy, StudioCopy } from "./copy";
import { el } from "./dom";

export type CoPhotoLayoutMode = "ar_cutout" | "twin_polaroid" | "club_postcard";

export type CoPhotoFrameTheme = "foldbook" | "ink" | "crimson" | "matcha";

export type CoPhotoState = {
  layout: CoPhotoLayoutMode;
  theme: CoPhotoFrameTheme;
  caption: string;
  captionCustom: boolean;
  mirrorSelfie: boolean;
  naiwaXPercent: number;
  naiwaYPercent: number;
  naiwaScale: number;
};

export type CoPhotoSectionCallbacks = {
  readonly captureModelTransparent: (
    width: number,
    height: number,
  ) => HTMLCanvasElement | null;
  readonly captureClubRoom: (
    width: number,
    height: number,
  ) => HTMLCanvasElement | null;
  readonly getActiveModelLabel: () => string;
};

export type CoPhotoSectionHandle = {
  readonly element: HTMLElement;
  readonly refresh3dCapture: () => void;
  readonly dispose: () => void;
};

type CoPhotoThemePalette = {
  readonly outerBg: string;
  readonly innerMat: string;
  readonly windowBgStart: string;
  readonly windowBgEnd: string;
  readonly border: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly accent: string;
  readonly accentInk: string;
  readonly tapeColor: string;
  readonly polaroidPaper: string;
  readonly paperGrain: string;
  readonly placeholderBg: string;
};

type PlayerSource =
  | { readonly kind: "none" }
  | {
      readonly kind: "image";
      readonly drawable: CanvasImageSource;
      readonly width: number;
      readonly height: number;
      readonly label: string;
      readonly release: () => void;
    }
  | {
      readonly kind: "webcam";
      readonly video: HTMLVideoElement;
      readonly stream: MediaStream;
    };

type Rect = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

const PREVIEW_WIDTH = 1200;
const PREVIEW_HEIGHT = 760;
const EXPORT_WIDTH = 1600;
const EXPORT_HEIGHT = 1020;
const MODEL_CAPTURE_SIZE = 960;
const CLUB_CAPTURE_WIDTH = 1440;
const CLUB_CAPTURE_HEIGHT = 900;
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

const NAIWA_X_MIN = 15;
const NAIWA_X_MAX = 85;
const NAIWA_Y_MIN = 25;
const NAIWA_Y_MAX = 90;
const NAIWA_SCALE_MIN = 0.45;
const NAIWA_SCALE_MAX = 1.55;
const NAIWA_SCALE_STEP = 0.05;

const SERIF_FONT = '"Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
const SANS_FONT = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", system-ui, sans-serif';

const COPHOTO_LAYOUT_MODES: readonly CoPhotoLayoutMode[] = [
  "ar_cutout",
  "twin_polaroid",
  "club_postcard",
];

const COPHOTO_THEME_IDS: readonly CoPhotoFrameTheme[] = [
  "foldbook",
  "ink",
  "crimson",
  "matcha",
];

const COPHOTO_THEMES: Readonly<Record<CoPhotoFrameTheme, CoPhotoThemePalette>> = {
  foldbook: {
    outerBg: "#f8f3e6",
    innerMat: "#efe6d2",
    windowBgStart: "#f6efe0",
    windowBgEnd: "#e4d5bc",
    border: "#cfc0a4",
    ink: "#23304a",
    inkSoft: "#58637a",
    accent: "#b93d2b",
    accentInk: "#fdfaf3",
    tapeColor: "rgba(185, 61, 43, 0.72)",
    polaroidPaper: "#fffdf7",
    paperGrain: "rgba(130, 108, 76, 0.05)",
    placeholderBg: "#ede3ce",
  },
  ink: {
    outerBg: "#1c2436",
    innerMat: "#151c2b",
    windowBgStart: "#273552",
    windowBgEnd: "#172033",
    border: "#3d4b69",
    ink: "#f3ecdc",
    inkSoft: "#c0b9a9",
    accent: "#e09f4e",
    accentInk: "#171e2c",
    tapeColor: "rgba(224, 159, 78, 0.78)",
    polaroidPaper: "#f8f2e4",
    paperGrain: "rgba(255, 245, 220, 0.035)",
    placeholderBg: "#212c42",
  },
  crimson: {
    outerBg: "#f7eae3",
    innerMat: "#edd8ce",
    windowBgStart: "#f5e3d9",
    windowBgEnd: "#e3c5b7",
    border: "#cc9c8e",
    ink: "#3a1e1d",
    inkSoft: "#6d443f",
    accent: "#b23225",
    accentInk: "#fff9f4",
    tapeColor: "rgba(178, 50, 37, 0.78)",
    polaroidPaper: "#fffbf7",
    paperGrain: "rgba(140, 62, 48, 0.045)",
    placeholderBg: "#ecd5ca",
  },
  matcha: {
    outerBg: "#f1f5ea",
    innerMat: "#e2ebd4",
    windowBgStart: "#eaf2df",
    windowBgEnd: "#d2e0c0",
    border: "#b4c4a2",
    ink: "#223527",
    inkSoft: "#4b6150",
    accent: "#2d6c53",
    accentInk: "#f7faf2",
    tapeColor: "rgba(45, 108, 83, 0.74)",
    polaroidPaper: "#fcfef8",
    paperGrain: "rgba(52, 92, 64, 0.045)",
    placeholderBg: "#e0ead1",
  },
};

export function createInitialCoPhotoState(): CoPhotoState {
  return {
    layout: "ar_cutout",
    theme: "foldbook",
    caption: "",
    captionCustom: false,
    mirrorSelfie: false,
    naiwaXPercent: 72,
    naiwaYPercent: 62,
    naiwaScale: 0.95,
  };
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function formatDateStamp(): string {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

function formatExportFilename(): string {
  const now = new Date();
  const y = String(now.getFullYear());
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  return `origami-campus-cophoto-${y}${m}${d}-${hh}${mm}${ss}.png`;
}

function layoutLabel(copy: CoPhotoCopy, mode: CoPhotoLayoutMode): string {
  switch (mode) {
    case "ar_cutout":
      return copy.layoutArCutout;
    case "twin_polaroid":
      return copy.layoutTwinPolaroid;
    case "club_postcard":
      return copy.layoutClubPostcard;
  }
}

function themeLabel(copy: CoPhotoCopy, theme: CoPhotoFrameTheme): string {
  switch (theme) {
    case "foldbook":
      return copy.themeFoldbook;
    case "ink":
      return copy.themeInk;
    case "crimson":
      return copy.themeCrimson;
    case "matcha":
      return copy.themeMatcha;
  }
}

function isSupportedImageFile(file: File): boolean {
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return false;
  }
  const mime = file.type.toLowerCase();
  if (mime === "image/png" || mime === "image/jpeg" || mime === "image/webp") {
    return true;
  }
  const lower = file.name.toLowerCase();
  return (
    lower.endsWith(".png") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".webp")
  );
}

async function decodeLocalImageFile(
  file: File,
): Promise<{
  readonly drawable: CanvasImageSource;
  readonly width: number;
  readonly height: number;
  readonly release: () => void;
}> {
  if (typeof window.createImageBitmap === "function") {
    try {
      const bitmap = await window.createImageBitmap(file);
      if (bitmap.width > 0 && bitmap.height > 0) {
        let closed = false;
        return {
          drawable: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          release: (): void => {
            if (!closed) {
              closed = true;
              bitmap.close();
            }
          },
        };
      }
      bitmap.close();
    } catch {
      // Fall through to HTMLImageElement decoding below.
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    let revoked = false;
    const revoke = (): void => {
      if (!revoked) {
        revoked = true;
        URL.revokeObjectURL(objectUrl);
      }
    };

    const image = new Image();
    image.onload = (): void => {
      if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
        revoke();
        reject(new Error("image has zero dimensions"));
        return;
      }
      resolve({
        drawable: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        release: revoke,
      });
    };
    image.onerror = (): void => {
      revoke();
      reject(new Error("failed to decode local image"));
    };
    image.src = objectUrl;
  });
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawCoverDrawable(
  ctx: CanvasRenderingContext2D,
  drawable: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  dest: Rect,
  mirror: boolean,
): void {
  if (srcWidth <= 0 || srcHeight <= 0 || dest.width <= 0 || dest.height <= 0) {
    return;
  }
  const srcRatio = srcWidth / srcHeight;
  const destRatio = dest.width / dest.height;

  let sx = 0;
  let sy = 0;
  let sw = srcWidth;
  let sh = srcHeight;

  if (srcRatio > destRatio) {
    sw = srcHeight * destRatio;
    sx = (srcWidth - sw) / 2;
  } else {
    sh = srcWidth / destRatio;
    sy = (srcHeight - sh) / 2;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(dest.x, dest.y, dest.width, dest.height);
  ctx.clip();
  if (mirror) {
    ctx.translate(dest.x + dest.width, dest.y);
    ctx.scale(-1, 1);
    ctx.drawImage(drawable, sx, sy, sw, sh, 0, 0, dest.width, dest.height);
  } else {
    ctx.drawImage(drawable, sx, sy, sw, sh, dest.x, dest.y, dest.width, dest.height);
  }
  ctx.restore();
}

function drawStudioPlaceholder(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  palette: CoPhotoThemePalette,
  title: string,
  hint: string,
  compact: boolean,
): void {
  const u = rect.width / 1000;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.width, rect.height);
  ctx.clip();

  const grad = ctx.createLinearGradient(
    rect.x,
    rect.y,
    rect.x + rect.width,
    rect.y + rect.height,
  );
  grad.addColorStop(0, palette.windowBgStart);
  grad.addColorStop(1, palette.placeholderBg);
  ctx.fillStyle = grad;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

  // Architectural origami fold grid lines
  ctx.strokeStyle = palette.paperGrain;
  ctx.lineWidth = Math.max(1, 1.5 * u);
  const step = Math.max(24, Math.round(rect.width / 12));
  for (let offset = -rect.height; offset < rect.width + rect.height; offset += step) {
    ctx.beginPath();
    ctx.moveTo(rect.x + offset, rect.y);
    ctx.lineTo(rect.x + offset - rect.height * 0.55, rect.y + rect.height);
    ctx.stroke();
  }

  // Viewfinder corner brackets
  const pad = Math.max(14, rect.width * 0.045);
  const arm = Math.max(12, Math.min(rect.width, rect.height) * 0.075);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = Math.max(1.5, 2.2 * u);

  const corners: readonly (readonly [number, number, number, number])[] = [
    [rect.x + pad, rect.y + pad, 1, 1],
    [rect.x + rect.width - pad, rect.y + pad, -1, 1],
    [rect.x + pad, rect.y + rect.height - pad, 1, -1],
    [rect.x + rect.width - pad, rect.y + rect.height - pad, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * arm);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * arm, cy);
    ctx.stroke();
  }

  // Warm studio portrait silhouette emblem
  const centerX = compact ? rect.x + rect.width * 0.5 : rect.x + rect.width * 0.36;
  const centerY = rect.y + rect.height * (compact ? 0.44 : 0.45);
  const emblemR = Math.min(rect.width, rect.height) * (compact ? 0.2 : 0.16);

  ctx.fillStyle = palette.outerBg;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = Math.max(1.5, 2 * u);
  ctx.beginPath();
  ctx.arc(centerX, centerY, emblemR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Silhouette head and shoulders inside emblem
  ctx.fillStyle = palette.inkSoft;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.arc(centerX, centerY - emblemR * 0.18, emblemR * 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(
    centerX,
    centerY + emblemR * 0.48,
    emblemR * 0.54,
    emblemR * 0.36,
    0,
    Math.PI,
    Math.PI * 2,
  );
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Small camera lens dot accent
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(centerX + emblemR * 0.62, centerY - emblemR * 0.62, Math.max(4, emblemR * 0.12), 0, Math.PI * 2);
  ctx.fill();

  if (!compact) {
    const titleSize = Math.max(16, Math.round(rect.width * 0.025));
    const hintSize = Math.max(12, Math.round(rect.width * 0.0155));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${titleSize}px ${SERIF_FONT}`;
    ctx.fillText(title, centerX, centerY + emblemR + titleSize * 1.45, rect.width * 0.56);

    ctx.fillStyle = palette.inkSoft;
    ctx.font = `400 ${hintSize}px ${SANS_FONT}`;
    ctx.fillText(
      hint,
      centerX,
      centerY + emblemR + titleSize * 1.45 + hintSize * 1.85,
      rect.width * 0.58,
    );
  } else {
    const miniSize = Math.max(11, Math.round(rect.width * 0.055));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = palette.inkSoft;
    ctx.font = `600 ${miniSize}px ${SANS_FONT}`;
    ctx.fillText(title, centerX, centerY + emblemR + miniSize * 1.5, rect.width * 0.84);
  }

  ctx.restore();
}

function drawPlayerPortrait(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  source: PlayerSource,
  mirror: boolean,
  palette: CoPhotoThemePalette,
  copy: CoPhotoCopy,
  compactPlaceholder: boolean,
): void {
  if (source.kind === "webcam") {
    const videoWidth = source.video.videoWidth;
    const videoHeight = source.video.videoHeight;
    if (videoWidth > 0 && videoHeight > 0 && source.video.readyState >= 2) {
      drawCoverDrawable(ctx, source.video, videoWidth, videoHeight, rect, mirror);
      return;
    }
  } else if (source.kind === "image") {
    drawCoverDrawable(ctx, source.drawable, source.width, source.height, rect, mirror);
    return;
  }

  drawStudioPlaceholder(
    ctx,
    rect,
    palette,
    compactPlaceholder ? copy.windowPlayerLabel : copy.placeholderTitle,
    copy.placeholderHint,
    compactPlaceholder,
  );
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
  opacity: number,
): void {
  if (radiusX <= 1 || radiusY <= 1) {
    return;
  }
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(1, radiusY / radiusX);
  const shadowGrad = ctx.createRadialGradient(0, 0, radiusX * 0.08, 0, 0, radiusX);
  shadowGrad.addColorStop(0, `rgba(22, 16, 12, ${opacity.toFixed(3)})`);
  shadowGrad.addColorStop(0.65, `rgba(22, 16, 12, ${(opacity * 0.35).toFixed(3)})`);
  shadowGrad.addColorStop(1, "rgba(22, 16, 12, 0)");
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radiusX, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWaitingPill(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  text: string,
  palette: CoPhotoThemePalette,
  u: number,
): void {
  const fontSize = Math.max(13, Math.round(15 * u));
  ctx.save();
  ctx.font = `600 ${fontSize}px ${SANS_FONT}`;
  const metrics = ctx.measureText(text);
  const padX = 18 * u;
  const boxW = metrics.width + padX * 2;
  const boxH = 38 * u;
  const bx = centerX - boxW / 2;
  const by = centerY - boxH / 2;

  ctx.fillStyle = palette.outerBg;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = Math.max(1, 1.4 * u);
  traceRoundedRect(ctx, bx, by, boxW, boxH, 6 * u);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.inkSoft;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, centerX, centerY);
  ctx.restore();
}

function drawWashiTape(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  tapeWidth: number,
  tapeHeight: number,
  angleRadians: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(angleRadians);
  ctx.fillStyle = color;
  ctx.fillRect(-tapeWidth / 2, -tapeHeight / 2, tapeWidth, tapeHeight);
  // Subtle translucent paper highlight along tape center
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.fillRect(-tapeWidth / 2, -tapeHeight * 0.16, tapeWidth, tapeHeight * 0.32);
  ctx.restore();
}

function computePhotoRect(width: number, height: number): Rect {
  const u = width / PREVIEW_WIDTH;
  const marginX = 36 * u;
  const topY = 74 * u;
  const footerHeight = 114 * u;
  return {
    x: marginX,
    y: topY,
    width: width - marginX * 2,
    height: Math.max(120, height - topY - footerHeight),
  };
}

function drawFittingCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseFontSize: number,
  minFontSize: number,
): void {
  let fontSize = baseFontSize;
  ctx.font = `700 ${fontSize}px ${SERIF_FONT}`;
  while (fontSize > minFontSize && ctx.measureText(text).width > maxWidth) {
    fontSize -= 2;
    ctx.font = `700 ${fontSize}px ${SERIF_FONT}`;
  }
  ctx.fillText(text, x, y, maxWidth);
}

type CompositeRenderParams = {
  readonly width: number;
  readonly height: number;
  readonly state: CoPhotoState;
  readonly copy: CoPhotoCopy;
  readonly playerSource: PlayerSource;
  readonly modelSnapshot: HTMLCanvasElement | null;
  readonly clubSnapshot: HTMLCanvasElement | null;
  readonly activeModelLabel: string;
};

function renderCoPhotoComposition(
  ctx: CanvasRenderingContext2D,
  params: CompositeRenderParams,
): void {
  const {
    width,
    height,
    state,
    copy,
    playerSource,
    modelSnapshot,
    clubSnapshot,
    activeModelLabel,
  } = params;

  const u = width / PREVIEW_WIDTH;
  const palette = COPHOTO_THEMES[state.theme];
  const photo = computePhotoRect(width, height);

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // Outer Foldbook paper card surface
  ctx.fillStyle = palette.outerBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical paper grain texture lines
  ctx.fillStyle = palette.paperGrain;
  for (let gx = 0; gx < width; gx += Math.max(12, Math.round(18 * u))) {
    ctx.fillRect(gx, 0, Math.max(1, u), height);
  }

  // Signature left Foldbook binding accent stripe
  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, 0, 8 * u, height);

  // Crisp editorial outer hairline border
  const frameInset = 14 * u;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = Math.max(1, 1.5 * u);
  ctx.strokeRect(
    frameInset,
    frameInset,
    width - frameInset * 2,
    height - frameInset * 2,
  );

  // --- Top Header Strip ---
  const badgeFontSize = Math.max(12, Math.round(14 * u));
  ctx.font = `700 ${badgeFontSize}px ${SANS_FONT}`;
  const badgeText = copy.frameBadge;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgePadX = 12 * u;
  const badgeW = badgeMetrics.width + badgePadX * 2;
  const badgeH = 30 * u;
  const badgeX = photo.x;
  const badgeY = 29 * u;

  ctx.fillStyle = palette.accent;
  ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
  ctx.fillStyle = palette.accentInk;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, badgeX + badgePadX, badgeY + badgeH / 2 + 0.5 * u);

  // Top-right metadata: active 3D model name + date stamp
  const metaFontSize = Math.max(12, Math.round(14 * u));
  ctx.font = `600 ${metaFontSize}px ${SANS_FONT}`;
  ctx.fillStyle = palette.inkSoft;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  const topMeta = `${activeModelLabel}  ·  ${formatDateStamp()}`;
  ctx.fillText(topMeta, photo.x + photo.width, badgeY + badgeH / 2 + 0.5 * u, photo.width - badgeW - 20 * u);

  // --- Main Photo Stage (3 Modes) ---
  if (state.layout === "ar_cutout") {
    drawArCutoutStage(ctx, photo, u, palette, params);
  } else if (state.layout === "twin_polaroid") {
    drawTwinPolaroidStage(ctx, photo, u, palette, params);
  } else {
    drawClubPostcardStage(ctx, photo, u, palette, params);
  }

  // Crisp inner photo window border
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = Math.max(1, 1.6 * u);
  ctx.strokeRect(photo.x, photo.y, photo.width, photo.height);

  // --- Bottom Polaroid Caption & Seal Stamp Strip ---
  const footerTop = photo.y + photo.height;
  const footerHeight = height - footerTop;
  const sealBoxSize = 68 * u;
  const sealX = photo.x + photo.width - sealBoxSize;
  const sealY = footerTop + (footerHeight - sealBoxSize) / 2;

  const resolvedCaption =
    state.captionCustom && state.caption.trim().length > 0
      ? state.caption.trim()
      : copy.defaultCaption;

  const captionMaxW = photo.width - sealBoxSize - 32 * u;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  drawFittingCaption(
    ctx,
    resolvedCaption,
    photo.x,
    footerTop + footerHeight * 0.39,
    captionMaxW,
    Math.round(28 * u),
    Math.round(17 * u),
  );

  // Sub-line: mode label + model name
  const subFontSize = Math.max(12, Math.round(14 * u));
  ctx.font = `500 ${subFontSize}px ${SANS_FONT}`;
  ctx.fillStyle = palette.inkSoft;
  const subLine = `${layoutLabel(copy, state.layout)}  ·  ${copy.activeModelPrefix}${activeModelLabel}`;
  ctx.fillText(subLine, photo.x, footerTop + footerHeight * 0.72, captionMaxW);

  // Decorative vermilion / accent square seal stamp
  ctx.save();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = Math.max(1.8, 2.2 * u);
  ctx.strokeRect(sealX, sealY, sealBoxSize, sealBoxSize);
  ctx.lineWidth = Math.max(1, 1 * u);
  ctx.strokeRect(
    sealX + 4.5 * u,
    sealY + 4.5 * u,
    sealBoxSize - 9 * u,
    sealBoxSize - 9 * u,
  );
  const sealFontSize = Math.max(11, Math.round(13.5 * u));
  ctx.font = `700 ${sealFontSize}px ${SERIF_FONT}`;
  ctx.fillStyle = palette.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    copy.sealStamp,
    sealX + sealBoxSize / 2,
    sealY + sealBoxSize / 2,
    sealBoxSize - 14 * u,
  );
  ctx.restore();

  ctx.restore();
}

function drawArCutoutStage(
  ctx: CanvasRenderingContext2D,
  photo: Rect,
  u: number,
  palette: CoPhotoThemePalette,
  params: CompositeRenderParams,
): void {
  const { state, copy, playerSource, modelSnapshot } = params;

  ctx.save();
  ctx.beginPath();
  ctx.rect(photo.x, photo.y, photo.width, photo.height);
  ctx.clip();

  // Background: player webcam / uploaded photo or warm studio placeholder
  drawPlayerPortrait(ctx, photo, playerSource, state.mirrorSelfie, palette, copy, false);

  // Gentle bottom vignette for natural foreground grounding
  const vignette = ctx.createLinearGradient(
    0,
    photo.y + photo.height * 0.68,
    0,
    photo.y + photo.height,
  );
  vignette.addColorStop(0, "rgba(18, 14, 10, 0)");
  vignette.addColorStop(1, "rgba(18, 14, 10, 0.18)");
  ctx.fillStyle = vignette;
  ctx.fillRect(photo.x, photo.y + photo.height * 0.68, photo.width, photo.height * 0.32);

  // Foreground: transparent-alpha 3D Naiwa snapshot positioned via X/Y/Scale
  const centerX = photo.x + (clamp(state.naiwaXPercent, NAIWA_X_MIN, NAIWA_X_MAX) / 100) * photo.width;
  const centerY = photo.y + (clamp(state.naiwaYPercent, NAIWA_Y_MIN, NAIWA_Y_MAX) / 100) * photo.height;

  if (modelSnapshot !== null && modelSnapshot.width > 0 && modelSnapshot.height > 0) {
    const scale = clamp(state.naiwaScale, NAIWA_SCALE_MIN, NAIWA_SCALE_MAX);
    const drawHeight = photo.height * 0.68 * scale;
    const aspect = modelSnapshot.width / modelSnapshot.height;
    const drawWidth = drawHeight * aspect;

    // Grounded contact drop shadow beneath 3D Naiwa feet
    drawGroundShadow(
      ctx,
      centerX,
      centerY + drawHeight * 0.37,
      drawWidth * 0.27,
      drawHeight * 0.055,
      0.34,
    );

    ctx.drawImage(
      modelSnapshot,
      centerX - drawWidth / 2,
      centerY - drawHeight / 2,
      drawWidth,
      drawHeight,
    );
  } else {
    drawWaitingPill(ctx, centerX, centerY, copy.modelWaitingHint, palette, u);
  }

  ctx.restore();
}

function drawTwinPolaroidStage(
  ctx: CanvasRenderingContext2D,
  photo: Rect,
  u: number,
  palette: CoPhotoThemePalette,
  params: CompositeRenderParams,
): void {
  const { state, copy, playerSource, modelSnapshot, activeModelLabel } = params;

  ctx.save();
  ctx.beginPath();
  ctx.rect(photo.x, photo.y, photo.width, photo.height);
  ctx.clip();

  // Warm Foldbook mat backdrop
  ctx.fillStyle = palette.innerMat;
  ctx.fillRect(photo.x, photo.y, photo.width, photo.height);

  // Center foldbook spine crease shadow
  const spineX = photo.x + photo.width / 2;
  const spineShadow = ctx.createLinearGradient(spineX - 24 * u, 0, spineX + 24 * u, 0);
  spineShadow.addColorStop(0, "rgba(20, 16, 12, 0)");
  spineShadow.addColorStop(0.5, "rgba(20, 16, 12, 0.14)");
  spineShadow.addColorStop(1, "rgba(20, 16, 12, 0)");
  ctx.fillStyle = spineShadow;
  ctx.fillRect(spineX - 24 * u, photo.y, 48 * u, photo.height);

  const outerPad = 24 * u;
  const centerGap = 32 * u;
  const cardW = (photo.width - outerPad * 2 - centerGap) / 2;
  const cardH = photo.height - outerPad * 2;
  const framePad = 14 * u;
  const chinHeight = 42 * u;

  const leftCard: Rect = {
    x: photo.x + outerPad,
    y: photo.y + outerPad,
    width: cardW,
    height: cardH,
  };
  const rightCard: Rect = {
    x: photo.x + outerPad + cardW + centerGap,
    y: photo.y + outerPad,
    width: cardW,
    height: cardH,
  };

  const drawPolaroidMat = (card: Rect): Rect => {
    ctx.save();
    ctx.shadowColor = "rgba(18, 14, 10, 0.18)";
    ctx.shadowBlur = 16 * u;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6 * u;
    ctx.fillStyle = palette.polaroidPaper;
    ctx.fillRect(card.x, card.y, card.width, card.height);
    ctx.restore();

    ctx.strokeStyle = palette.border;
    ctx.lineWidth = Math.max(1, 1.2 * u);
    ctx.strokeRect(card.x, card.y, card.width, card.height);

    return {
      x: card.x + framePad,
      y: card.y + framePad,
      width: card.width - framePad * 2,
      height: card.height - framePad - chinHeight,
    };
  };

  // Left Window: Player Real Photo / Webcam
  const leftWindow = drawPolaroidMat(leftCard);
  drawPlayerPortrait(
    ctx,
    leftWindow,
    playerSource,
    state.mirrorSelfie,
    palette,
    copy,
    true,
  );
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = Math.max(1, 1 * u);
  ctx.strokeRect(leftWindow.x, leftWindow.y, leftWindow.width, leftWindow.height);

  const chinFont = Math.max(12, Math.round(14 * u));
  ctx.font = `600 ${chinFont}px ${SANS_FONT}`;
  ctx.fillStyle = "#3b352d";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(
    copy.windowPlayerLabel,
    leftWindow.x,
    leftWindow.y + leftWindow.height + chinHeight * 0.54,
    leftWindow.width,
  );

  // Right Window: Live 3D Naiwa on Soft Studio Gradient Backdrop
  const rightWindow = drawPolaroidMat(rightCard);
  const studioGrad = ctx.createRadialGradient(
    rightWindow.x + rightWindow.width * 0.5,
    rightWindow.y + rightWindow.height * 0.38,
    rightWindow.width * 0.08,
    rightWindow.x + rightWindow.width * 0.5,
    rightWindow.y + rightWindow.height * 0.5,
    rightWindow.width * 0.78,
  );
  studioGrad.addColorStop(0, palette.windowBgStart);
  studioGrad.addColorStop(1, palette.windowBgEnd);
  ctx.fillStyle = studioGrad;
  ctx.fillRect(rightWindow.x, rightWindow.y, rightWindow.width, rightWindow.height);

  if (modelSnapshot !== null && modelSnapshot.width > 0 && modelSnapshot.height > 0) {
    const scaleFit = Math.min(
      (rightWindow.width * 0.92) / modelSnapshot.width,
      (rightWindow.height * 0.92) / modelSnapshot.height,
    );
    const drawW = modelSnapshot.width * scaleFit;
    const drawH = modelSnapshot.height * scaleFit;
    const cx = rightWindow.x + rightWindow.width / 2;
    const cy = rightWindow.y + rightWindow.height * 0.51;

    drawGroundShadow(ctx, cx, cy + drawH * 0.36, drawW * 0.28, drawH * 0.055, 0.28);
    ctx.drawImage(modelSnapshot, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  } else {
    drawWaitingPill(
      ctx,
      rightWindow.x + rightWindow.width / 2,
      rightWindow.y + rightWindow.height / 2,
      copy.modelWaitingHint,
      palette,
      u,
    );
  }

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = Math.max(1, 1 * u);
  ctx.strokeRect(rightWindow.x, rightWindow.y, rightWindow.width, rightWindow.height);

  ctx.font = `600 ${chinFont}px ${SANS_FONT}`;
  ctx.fillStyle = "#3b352d";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(
    activeModelLabel,
    rightWindow.x + rightWindow.width,
    rightWindow.y + rightWindow.height + chinHeight * 0.54,
    rightWindow.width,
  );

  // Decorative washi tape accents on outer corners
  drawWashiTape(
    ctx,
    leftCard.x + 26 * u,
    leftCard.y + 8 * u,
    78 * u,
    22 * u,
    -0.48,
    palette.tapeColor,
  );
  drawWashiTape(
    ctx,
    rightCard.x + rightCard.width - 26 * u,
    rightCard.y + 8 * u,
    78 * u,
    22 * u,
    0.48,
    palette.tapeColor,
  );

  // Central connector badge bridging the two Polaroids
  const badgeR = 24 * u;
  const badgeCy = photo.y + photo.height * 0.48;
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(spineX, badgeCy, badgeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.polaroidPaper;
  ctx.lineWidth = Math.max(2, 3 * u);
  ctx.stroke();

  ctx.fillStyle = palette.accentInk;
  ctx.font = `700 ${Math.round(18 * u)}px ${SANS_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("×", spineX, badgeCy + 1 * u);

  ctx.restore();
}

function drawClubPostcardStage(
  ctx: CanvasRenderingContext2D,
  photo: Rect,
  u: number,
  palette: CoPhotoThemePalette,
  params: CompositeRenderParams,
): void {
  const { state, copy, playerSource, clubSnapshot } = params;

  ctx.save();
  ctx.beginPath();
  ctx.rect(photo.x, photo.y, photo.width, photo.height);
  ctx.clip();

  // Main scenic backdrop: Live 3D Club Studio Room Diorama snapshot
  if (clubSnapshot !== null && clubSnapshot.width > 0 && clubSnapshot.height > 0) {
    drawCoverDrawable(
      ctx,
      clubSnapshot,
      clubSnapshot.width,
      clubSnapshot.height,
      photo,
      false,
    );
  } else {
    const roomGrad = ctx.createLinearGradient(
      photo.x,
      photo.y,
      photo.x + photo.width,
      photo.y + photo.height,
    );
    roomGrad.addColorStop(0, palette.windowBgStart);
    roomGrad.addColorStop(1, palette.windowBgEnd);
    ctx.fillStyle = roomGrad;
    ctx.fillRect(photo.x, photo.y, photo.width, photo.height);
    drawWaitingPill(
      ctx,
      photo.x + photo.width * 0.36,
      photo.y + photo.height * 0.5,
      copy.clubWaitingHint,
      palette,
      u,
    );
  }

  // Subtle postcard corner stamp in bottom-left
  const tagText = "10.0m × 8.4m · CLUB STUDIO";
  const tagFontSize = Math.max(11, Math.round(12.5 * u));
  ctx.font = `600 ${tagFontSize}px ${SANS_FONT}`;
  const tagW = ctx.measureText(tagText).width + 20 * u;
  const tagH = 26 * u;
  const tagX = photo.x + 18 * u;
  const tagY = photo.y + photo.height - tagH - 16 * u;
  ctx.fillStyle = "rgba(24, 28, 36, 0.64)";
  ctx.fillRect(tagX, tagY, tagW, tagH);
  ctx.fillStyle = "#f9f4e8";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(tagText, tagX + 10 * u, tagY + tagH / 2 + 0.5 * u);

  // Tilted cream Polaroid player selfie badge pinned in top-right corner
  const cardW = photo.width * 0.275;
  const cardH = cardW * 1.16;
  const cardCenterX = photo.x + photo.width - cardW * 0.63;
  const cardCenterY = photo.y + cardH * 0.58;
  const tiltRad = 0.075;

  ctx.save();
  ctx.translate(cardCenterX, cardCenterY);
  ctx.rotate(tiltRad);

  // Realistic soft drop shadow beneath pinned Polaroid
  ctx.save();
  ctx.shadowColor = "rgba(16, 12, 8, 0.34)";
  ctx.shadowBlur = 22 * u;
  ctx.shadowOffsetX = 4 * u;
  ctx.shadowOffsetY = 10 * u;
  ctx.fillStyle = palette.polaroidPaper;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
  ctx.restore();

  ctx.strokeStyle = "rgba(130, 114, 92, 0.45)";
  ctx.lineWidth = Math.max(1, 1.2 * u);
  ctx.strokeRect(-cardW / 2, -cardH / 2, cardW, cardH);

  const innerPad = 12 * u;
  const chinH = 40 * u;
  const innerRect: Rect = {
    x: -cardW / 2 + innerPad,
    y: -cardH / 2 + innerPad,
    width: cardW - innerPad * 2,
    height: cardH - innerPad - chinH,
  };

  drawPlayerPortrait(
    ctx,
    innerRect,
    playerSource,
    state.mirrorSelfie,
    palette,
    copy,
    true,
  );
  ctx.strokeStyle = "rgba(130, 114, 92, 0.35)";
  ctx.lineWidth = Math.max(1, 1 * u);
  ctx.strokeRect(innerRect.x, innerRect.y, innerRect.width, innerRect.height);

  // Polaroid chin tag
  const polaroidCaptionSize = Math.max(11, Math.round(13.5 * u));
  ctx.font = `700 ${polaroidCaptionSize}px ${SERIF_FONT}`;
  ctx.fillStyle = "#3a2e24";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    copy.postcardSelfieTag,
    0,
    innerRect.y + innerRect.height + chinH * 0.52,
    innerRect.width,
  );

  // Crimson washi-tape accent pinning the Polaroid to the club room postcard
  drawWashiTape(
    ctx,
    0,
    -cardH / 2 + 2 * u,
    cardW * 0.42,
    24 * u,
    -0.14,
    "rgba(185, 58, 42, 0.78)",
  );

  ctx.restore();
  ctx.restore();
}

export function renderCoPhotoSection(
  studioCopy: StudioCopy,
  state: CoPhotoState,
  callbacks: CoPhotoSectionCallbacks,
): CoPhotoSectionHandle {
  const c = studioCopy.cophoto;
  let disposed = false;
  let playerSource: PlayerSource = { kind: "none" };
  let cachedModelSnapshot: HTMLCanvasElement | null = null;
  let cachedClubSnapshot: HTMLCanvasElement | null = null;
  let webcamRafId: number | null = null;
  let cameraRequestSeq = 0;
  let uploadRequestSeq = 0;
  const pendingTimers = new Set<number>();
  const activeExportUrls = new Set<string>();

  const section = el("section", "block studio-section");
  const title = el("h2");
  title.textContent = c.title;
  const lead = el("p", "lead");
  lead.textContent = c.lead;

  // Hidden off-screen video element kept in DOM so WebKit/Safari decodes live camera frames reliably.
  const hiddenVideo = el("video", "cophoto-hidden-video");
  hiddenVideo.playsInline = true;
  hiddenVideo.muted = true;
  hiddenVideo.setAttribute("aria-hidden", "true");

  const grid = el("div", "studio-cophoto-grid");

  // --- Left Column: Live Compositing Canvas Stage ---
  const stageCard = el("div", "cophoto-stage-card");

  const stageHeader = el("div", "cophoto-stage-header");
  const privacyBadge = el("span", "cophoto-privacy-badge");
  privacyBadge.textContent = c.privacyBadge;
  const activeModelBadge = el("span", "cophoto-model-badge");
  stageHeader.append(privacyBadge, activeModelBadge);

  const canvas = el("canvas", "cophoto-canvas");
  canvas.width = PREVIEW_WIDTH;
  canvas.height = PREVIEW_HEIGHT;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", c.stageAriaLabel);

  const stageHint = el("p", "cophoto-stage-hint");
  stageHint.textContent = c.dragHintAr;

  stageCard.append(stageHeader, canvas, stageHint);

  // --- Right Column: Booth Controls ---
  const controls = el("div", "studio-form cophoto-controls");

  // 1. Layout Mode Chips
  const layoutGroupWrap = el("div", "studio-field");
  const layoutHeading = el("span", "cophoto-group-label");
  layoutHeading.textContent = c.layoutLabel;
  const layoutRow = el("div", "studio-chip-row");
  layoutRow.setAttribute("role", "group");
  layoutRow.setAttribute("aria-label", c.layoutLabel);
  const layoutButtons = new Map<CoPhotoLayoutMode, HTMLButtonElement>();
  layoutGroupWrap.append(layoutHeading, layoutRow);

  // 2. Portrait Source & 3D Sync Actions
  const sourceWrap = el("div", "studio-field");
  const sourceHeading = el("span", "cophoto-group-label");
  sourceHeading.textContent = c.sourceLabel;
  const sourceRow = el("div", "studio-chip-row cophoto-source-row");

  const webcamBtn = el("button", "studio-chip cophoto-webcam-btn");
  webcamBtn.type = "button";
  webcamBtn.textContent = c.startWebcam;
  webcamBtn.setAttribute("aria-pressed", "false");

  const uploadBtn = el("button", "studio-chip");
  uploadBtn.type = "button";
  uploadBtn.textContent = c.uploadPhoto;

  const photoFileInput = el("input");
  photoFileInput.id = "cophoto-upload-file";
  photoFileInput.type = "file";
  photoFileInput.accept = "image/png,image/jpeg,image/webp";
  photoFileInput.hidden = true;

  const sync3dBtn = el("button", "studio-chip");
  sync3dBtn.type = "button";
  sync3dBtn.textContent = c.sync3dView;

  const mirrorBtn = el("button", "studio-chip");
  mirrorBtn.type = "button";
  mirrorBtn.textContent = c.mirrorSelfie;
  mirrorBtn.setAttribute("aria-pressed", state.mirrorSelfie ? "true" : "false");

  const clearPhotoBtn = el("button", "studio-chip");
  clearPhotoBtn.type = "button";
  clearPhotoBtn.textContent = c.clearPhoto;
  clearPhotoBtn.hidden = true;

  sourceRow.append(webcamBtn, uploadBtn, sync3dBtn, mirrorBtn, clearPhotoBtn);
  sourceWrap.append(sourceHeading, sourceRow, photoFileInput);

  // 3. AR Placement Sliders (visible only in ar_cutout mode)
  const slidersBox = el("div", "cophoto-sliders");
  const slidersHeading = el("span", "cophoto-group-label");
  slidersHeading.textContent = c.positionSectionLabel;

  const createRangeRow = (
    id: string,
    labelText: string,
    min: number,
    max: number,
    step: number,
    initialValue: number,
  ): {
    readonly row: HTMLElement;
    readonly input: HTMLInputElement;
    readonly readout: HTMLElement;
  } => {
    const row = el("div", "cophoto-slider-row");
    const header = el("div", "club-slider-header");
    const label = el("label");
    label.htmlFor = id;
    label.textContent = labelText;
    const readout = el("span", "club-readout");
    header.append(label, readout);

    const input = el("input", "club-range");
    input.id = id;
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(initialValue);
    row.append(header, input);
    return { row, input, readout };
  };

  const xSlider = createRangeRow(
    "cophoto-naiwa-x",
    c.sliderPosX,
    NAIWA_X_MIN,
    NAIWA_X_MAX,
    1,
    state.naiwaXPercent,
  );
  const ySlider = createRangeRow(
    "cophoto-naiwa-y",
    c.sliderPosY,
    NAIWA_Y_MIN,
    NAIWA_Y_MAX,
    1,
    state.naiwaYPercent,
  );
  const scaleSlider = createRangeRow(
    "cophoto-naiwa-scale",
    c.sliderScale,
    NAIWA_SCALE_MIN,
    NAIWA_SCALE_MAX,
    NAIWA_SCALE_STEP,
    state.naiwaScale,
  );

  slidersBox.append(slidersHeading, xSlider.row, ySlider.row, scaleSlider.row);

  // 4. Editable Caption Input
  const captionField = el("div", "studio-field");
  const captionLabel = el("label");
  captionLabel.htmlFor = "cophoto-caption-input";
  captionLabel.textContent = c.captionLabel;
  const captionInput = el("input");
  captionInput.id = "cophoto-caption-input";
  captionInput.type = "text";
  captionInput.maxLength = 64;
  captionInput.placeholder = c.captionPlaceholder;
  captionInput.value = state.captionCustom ? state.caption : c.defaultCaption;
  captionField.append(captionLabel, captionInput);

  // 5. Foldbook Frame Theme Chips
  const themeField = el("div", "studio-field");
  const themeHeading = el("span", "cophoto-group-label");
  themeHeading.textContent = c.themeLabel;
  const themeRow = el("div", "studio-chip-row");
  themeRow.setAttribute("role", "group");
  themeRow.setAttribute("aria-label", c.themeLabel);
  const themeButtons = new Map<CoPhotoFrameTheme, HTMLButtonElement>();
  themeField.append(themeHeading, themeRow);

  // 6. Status / Error Notice + Primary Export CTA
  const statusNotice = el("p", "studio-copy-notice cophoto-notice");
  statusNotice.setAttribute("role", "status");
  statusNotice.setAttribute("aria-live", "polite");

  const ctaRow = el("div", "actions cophoto-cta-row");
  const downloadPngBtn = el("button", "action cophoto-download-btn");
  downloadPngBtn.type = "button";
  downloadPngBtn.textContent = c.downloadPng;
  ctaRow.append(downloadPngBtn);

  controls.append(
    layoutGroupWrap,
    sourceWrap,
    slidersBox,
    captionField,
    themeField,
    statusNotice,
    ctaRow,
  );

  grid.append(stageCard, controls);
  section.append(title, lead, grid, hiddenVideo);

  // =========================================================================
  // Compositing, State Sync & Resource Management Helpers
  // =========================================================================

  const previewCtx = canvas.getContext("2d");

  const setNotice = (message: string, isError: boolean): void => {
    statusNotice.textContent = message;
    statusNotice.classList.toggle("error", isError);
  };

  const stopWebcamLoop = (): void => {
    if (webcamRafId !== null) {
      window.cancelAnimationFrame(webcamRafId);
      webcamRafId = null;
    }
  };

  const releaseCurrentPlayerSource = (): void => {
    stopWebcamLoop();
    if (playerSource.kind === "webcam") {
      for (const track of playerSource.stream.getTracks()) {
        track.stop();
      }
      playerSource.video.pause();
      playerSource.video.srcObject = null;
    } else if (playerSource.kind === "image") {
      playerSource.release();
    }
    playerSource = { kind: "none" };
  };

  const renderPreviewFrame = (): void => {
    if (disposed || previewCtx === null) {
      return;
    }
    renderCoPhotoComposition(previewCtx, {
      width: PREVIEW_WIDTH,
      height: PREVIEW_HEIGHT,
      state,
      copy: c,
      playerSource,
      modelSnapshot: cachedModelSnapshot,
      clubSnapshot: cachedClubSnapshot,
      activeModelLabel: callbacks.getActiveModelLabel(),
    });
  };

  const syncControlState = (): void => {
    const activeModel = callbacks.getActiveModelLabel();
    activeModelBadge.textContent = `${c.activeModelPrefix}${activeModel}`;

    for (const [mode, btn] of layoutButtons) {
      btn.setAttribute("aria-pressed", mode === state.layout ? "true" : "false");
    }
    for (const [themeId, btn] of themeButtons) {
      btn.setAttribute("aria-pressed", themeId === state.theme ? "true" : "false");
    }

    const isArMode = state.layout === "ar_cutout";
    slidersBox.hidden = !isArMode;
    stageHint.hidden = !isArMode;
    canvas.classList.toggle("draggable", isArMode);

    xSlider.input.value = String(Math.round(state.naiwaXPercent));
    xSlider.readout.textContent = `${Math.round(state.naiwaXPercent)}%`;
    ySlider.input.value = String(Math.round(state.naiwaYPercent));
    ySlider.readout.textContent = `${Math.round(state.naiwaYPercent)}%`;
    scaleSlider.input.value = String(state.naiwaScale);
    scaleSlider.readout.textContent = `${state.naiwaScale.toFixed(2)}x`;

    const webcamRunning = playerSource.kind === "webcam";
    webcamBtn.textContent = webcamRunning ? c.stopWebcam : c.startWebcam;
    webcamBtn.setAttribute("aria-pressed", webcamRunning ? "true" : "false");
    mirrorBtn.setAttribute("aria-pressed", state.mirrorSelfie ? "true" : "false");
    clearPhotoBtn.hidden = playerSource.kind !== "image";
  };

  const captureSnapshotsFromViewers = (): boolean => {
    let capturedAny = false;
    const modelSnap = callbacks.captureModelTransparent(
      MODEL_CAPTURE_SIZE,
      MODEL_CAPTURE_SIZE,
    );
    if (modelSnap !== null) {
      cachedModelSnapshot = modelSnap;
      capturedAny = true;
    }
    const clubSnap = callbacks.captureClubRoom(
      CLUB_CAPTURE_WIDTH,
      CLUB_CAPTURE_HEIGHT,
    );
    if (clubSnap !== null) {
      cachedClubSnapshot = clubSnap;
      capturedAny = true;
    }
    return capturedAny;
  };

  const startWebcamLoop = (): void => {
    stopWebcamLoop();
    const tick = (): void => {
      if (disposed || playerSource.kind !== "webcam") {
        webcamRafId = null;
        return;
      }
      renderPreviewFrame();
      webcamRafId = window.requestAnimationFrame(tick);
    };
    webcamRafId = window.requestAnimationFrame(tick);
  };

  const stopWebcam = (announce: boolean): void => {
    cameraRequestSeq += 1;
    if (playerSource.kind === "webcam") {
      releaseCurrentPlayerSource();
      syncControlState();
      renderPreviewFrame();
      if (announce && !disposed) {
        setNotice(c.webcamStoppedNotice, false);
      }
    }
  };

  const startWebcam = async (): Promise<void> => {
    if (
      typeof navigator === "undefined" ||
      navigator.mediaDevices === undefined ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      setNotice(c.cameraUnavailableError, true);
      return;
    }

    const requestSeq = ++cameraRequestSeq;
    uploadRequestSeq += 1;
    webcamBtn.disabled = true;

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
    } catch (error) {
      if (!disposed && requestSeq === cameraRequestSeq) {
        webcamBtn.disabled = false;
        const isDenied =
          error instanceof DOMException &&
          (error.name === "NotAllowedError" ||
            error.name === "PermissionDeniedError" ||
            error.name === "SecurityError");
        setNotice(isDenied ? c.cameraDeniedError : c.cameraUnavailableError, true);
      }
      return;
    }

    if (disposed || requestSeq !== cameraRequestSeq) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      return;
    }

    releaseCurrentPlayerSource();
    hiddenVideo.srcObject = stream;
    try {
      await hiddenVideo.play();
    } catch {
      // Video playback may still advance frames on muted playsinline streams; verify below.
    }

    if (disposed || requestSeq !== cameraRequestSeq) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      hiddenVideo.pause();
      hiddenVideo.srcObject = null;
      return;
    }

    webcamBtn.disabled = false;
    playerSource = {
      kind: "webcam",
      video: hiddenVideo,
      stream,
    };
    syncControlState();
    renderPreviewFrame();
    startWebcamLoop();
    setNotice(c.webcamActiveNotice, false);
  };

  const handlePhotoUpload = async (file: File): Promise<void> => {
    if (!isSupportedImageFile(file)) {
      setNotice(c.photoInvalidError, true);
      return;
    }

    const requestSeq = ++uploadRequestSeq;
    cameraRequestSeq += 1;

    let decoded: {
      readonly drawable: CanvasImageSource;
      readonly width: number;
      readonly height: number;
      readonly release: () => void;
    };
    try {
      decoded = await decodeLocalImageFile(file);
    } catch {
      if (!disposed && requestSeq === uploadRequestSeq) {
        setNotice(c.photoInvalidError, true);
      }
      return;
    }

    if (disposed || requestSeq !== uploadRequestSeq) {
      decoded.release();
      return;
    }

    releaseCurrentPlayerSource();
    playerSource = {
      kind: "image",
      drawable: decoded.drawable,
      width: decoded.width,
      height: decoded.height,
      label: file.name,
      release: decoded.release,
    };
    syncControlState();
    renderPreviewFrame();
    setNotice(`${c.photoLoadedPrefix}${file.name}`, false);
  };

  const exportHighResPng = (): void => {
    // Capture latest 3D view right before exporting so rotated angles are preserved.
    captureSnapshotsFromViewers();
    renderPreviewFrame();

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = EXPORT_WIDTH;
    exportCanvas.height = EXPORT_HEIGHT;
    const exportCtx = exportCanvas.getContext("2d");
    if (exportCtx === null) {
      setNotice(c.exportErrorNotice, true);
      return;
    }

    renderCoPhotoComposition(exportCtx, {
      width: EXPORT_WIDTH,
      height: EXPORT_HEIGHT,
      state,
      copy: c,
      playerSource,
      modelSnapshot: cachedModelSnapshot,
      clubSnapshot: cachedClubSnapshot,
      activeModelLabel: callbacks.getActiveModelLabel(),
    });

    exportCanvas.toBlob((blob) => {
      if (disposed) {
        return;
      }
      if (blob === null) {
        setNotice(c.exportErrorNotice, true);
        return;
      }
      const objectUrl = URL.createObjectURL(blob);
      activeExportUrls.add(objectUrl);

      const link = el("a");
      link.href = objectUrl;
      link.download = formatExportFilename();
      document.body.append(link);
      link.click();
      link.remove();

      const timerId = window.setTimeout(() => {
        pendingTimers.delete(timerId);
        if (activeExportUrls.has(objectUrl)) {
          activeExportUrls.delete(objectUrl);
          URL.revokeObjectURL(objectUrl);
        }
      }, 1500);
      pendingTimers.add(timerId);

      setNotice(c.exportReadyNotice, false);
    }, "image/png");
  };

  // =========================================================================
  // Event Wiring
  // =========================================================================

  for (const mode of COPHOTO_LAYOUT_MODES) {
    const btn = el("button", "studio-chip");
    btn.type = "button";
    btn.textContent = layoutLabel(c, mode);
    btn.addEventListener("click", () => {
      state.layout = mode;
      if (mode === "club_postcard" || cachedModelSnapshot === null) {
        captureSnapshotsFromViewers();
      }
      syncControlState();
      renderPreviewFrame();
    });
    layoutButtons.set(mode, btn);
    layoutRow.append(btn);
  }

  for (const themeId of COPHOTO_THEME_IDS) {
    const btn = el("button", "studio-chip studio-theme-chip");
    btn.type = "button";
    const palette = COPHOTO_THEMES[themeId];
    const swatch = el("span", "studio-swatch");
    swatch.style.backgroundColor = palette.outerBg;
    swatch.style.borderColor = palette.accent;
    swatch.setAttribute("aria-hidden", "true");
    const labelSpan = el("span");
    labelSpan.textContent = themeLabel(c, themeId);
    btn.append(swatch, labelSpan);
    btn.addEventListener("click", () => {
      state.theme = themeId;
      syncControlState();
      renderPreviewFrame();
    });
    themeButtons.set(themeId, btn);
    themeRow.append(btn);
  }

  webcamBtn.addEventListener("click", () => {
    if (playerSource.kind === "webcam") {
      stopWebcam(true);
    } else {
      void startWebcam();
    }
  });

  uploadBtn.addEventListener("click", () => {
    photoFileInput.click();
  });

  photoFileInput.addEventListener("change", () => {
    const file = photoFileInput.files?.[0];
    if (file !== undefined) {
      void handlePhotoUpload(file);
      photoFileInput.value = "";
    }
  });

  clearPhotoBtn.addEventListener("click", () => {
    uploadRequestSeq += 1;
    releaseCurrentPlayerSource();
    syncControlState();
    renderPreviewFrame();
    setNotice(c.photoClearedNotice, false);
  });

  sync3dBtn.addEventListener("click", () => {
    const ok = captureSnapshotsFromViewers();
    syncControlState();
    renderPreviewFrame();
    setNotice(ok ? c.synced3dNotice : c.sync3dUnavailableNotice, !ok);
  });

  mirrorBtn.addEventListener("click", () => {
    state.mirrorSelfie = !state.mirrorSelfie;
    syncControlState();
    renderPreviewFrame();
  });

  xSlider.input.addEventListener("input", () => {
    const parsed = Number(xSlider.input.value);
    if (Number.isFinite(parsed)) {
      state.naiwaXPercent = clamp(Math.round(parsed), NAIWA_X_MIN, NAIWA_X_MAX);
      syncControlState();
      renderPreviewFrame();
    }
  });

  ySlider.input.addEventListener("input", () => {
    const parsed = Number(ySlider.input.value);
    if (Number.isFinite(parsed)) {
      state.naiwaYPercent = clamp(Math.round(parsed), NAIWA_Y_MIN, NAIWA_Y_MAX);
      syncControlState();
      renderPreviewFrame();
    }
  });

  scaleSlider.input.addEventListener("input", () => {
    const parsed = Number(scaleSlider.input.value);
    if (Number.isFinite(parsed)) {
      state.naiwaScale = Math.round(clamp(parsed, NAIWA_SCALE_MIN, NAIWA_SCALE_MAX) * 100) / 100;
      syncControlState();
      renderPreviewFrame();
    }
  });

  captionInput.addEventListener("input", () => {
    state.caption = captionInput.value;
    state.captionCustom = true;
    renderPreviewFrame();
  });

  downloadPngBtn.addEventListener("click", () => {
    exportHighResPng();
  });

  // Direct pointer-drag positioning on canvas in Live AR Cutout mode
  let dragPointerId: number | null = null;

  const updateNaiwaFromPointer = (event: PointerEvent): void => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const canvasX = ((event.clientX - rect.left) / rect.width) * PREVIEW_WIDTH;
    const canvasY = ((event.clientY - rect.top) / rect.height) * PREVIEW_HEIGHT;
    const photo = computePhotoRect(PREVIEW_WIDTH, PREVIEW_HEIGHT);
    const pctX = ((canvasX - photo.x) / photo.width) * 100;
    const pctY = ((canvasY - photo.y) / photo.height) * 100;
    state.naiwaXPercent = Math.round(clamp(pctX, NAIWA_X_MIN, NAIWA_X_MAX));
    state.naiwaYPercent = Math.round(clamp(pctY, NAIWA_Y_MIN, NAIWA_Y_MAX));
    syncControlState();
    renderPreviewFrame();
  };

  canvas.addEventListener("pointerdown", (event) => {
    if (state.layout !== "ar_cutout") {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    dragPointerId = event.pointerId;
    canvas.classList.add("dragging");
    canvas.setPointerCapture(event.pointerId);
    updateNaiwaFromPointer(event);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (dragPointerId !== event.pointerId) {
      return;
    }
    updateNaiwaFromPointer(event);
  });

  const endCanvasDrag = (event: PointerEvent): void => {
    if (dragPointerId !== event.pointerId) {
      return;
    }
    dragPointerId = null;
    canvas.classList.remove("dragging");
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  };

  canvas.addEventListener("pointerup", endCanvasDrag);
  canvas.addEventListener("pointercancel", endCanvasDrag);

  // Initial sync & paint
  captureSnapshotsFromViewers();
  syncControlState();
  renderPreviewFrame();

  return {
    element: section,
    refresh3dCapture: (): void => {
      if (disposed) {
        return;
      }
      captureSnapshotsFromViewers();
      syncControlState();
      renderPreviewFrame();
    },
    dispose: (): void => {
      if (disposed) {
        return;
      }
      disposed = true;
      cameraRequestSeq += 1;
      uploadRequestSeq += 1;
      releaseCurrentPlayerSource();
      for (const timerId of pendingTimers) {
        window.clearTimeout(timerId);
      }
      pendingTimers.clear();
      for (const url of activeExportUrls) {
        URL.revokeObjectURL(url);
      }
      activeExportUrls.clear();
      cachedModelSnapshot = null;
      cachedClubSnapshot = null;
    },
  };
}
