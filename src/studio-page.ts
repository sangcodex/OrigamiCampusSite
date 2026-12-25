/**
 * Interactive 3D Naiwa & DIY Studio page renderer.
 * Renders the 29-model 3D WebGL showcase stage, local .glb/.vrm dropzone with triangle budget
 * and Unity DiyValidator manifest.json builder, custom <div> Naiwa meme card studio,
 * and the interactive <div> + live 3D Club Studio Room floorplan designer.
 */
import type { SiteCopy, StudioCopy } from "./copy";
import { el } from "./dom";
import {
  buildDiyManifestJson,
  buildMemeCardHtmlSnippet,
  checkTriangleBudget,
  DEFAULT_STUDIO_MODEL_ID,
  findNaiwaMemePreset,
  findStudioModel,
  isVrmFilename,
  MEME_STICKER_IDS,
  MEME_THEME_IDS,
  MEME_THEME_PALETTES,
  modelsForCategory,
  NAIWA_MEME_PRESETS,
  poseSvgMarkup,
  resolveDiyModelFileName,
  slugifyFilename,
  stripModelExtension,
  validateSlug,
  type DiyAccessorySlot,
  type DiyKind,
  type DiyModelFileName,
  type MemeStickerId,
  type MemeThemeId,
  type NaiwaMemeId,
  type SlugValidationError,
  type StudioCategoryFilter,
  type StudioLocomotion,
  type StudioModelCopyKey,
} from "./studio-catalog";
import {
  createInitialClubPlannerState,
  renderClubPlannerSection,
  type ClubPlannerHandle,
  type ClubPlannerState,
} from "./studio-club-planner";
import {
  createInitialCoPhotoState,
  renderCoPhotoSection,
  type CoPhotoSectionHandle,
  type CoPhotoState,
} from "./studio-cophoto";
import {
  StudioGlbViewer,
  StudioViewerError,
  type StudioLightingMode,
  type StudioModelStats,
} from "./studio-viewer";
import type { Theme } from "./theme";

export type StudioUiState = {
  category: StudioCategoryFilter;
  selectedModelId: StudioModelCopyKey;
  lighting: StudioLightingMode;
  autoRotate: boolean;
  localFile: File | null;
  lastStats: StudioModelStats | null;
  diy: {
    kind: DiyKind;
    slug: string;
    displayName: string;
    displayNameCustom: boolean;
    subtitle: string;
    subtitleCustom: boolean;
    glbFile: DiyModelFileName;
    targetHeightMeters: number;
    locomotion: StudioLocomotion;
    slot: DiyAccessorySlot;
  };
  meme: {
    presetId: NaiwaMemeId;
    caption: string;
    captionCustom: boolean;
    subtitle: string;
    subtitleCustom: boolean;
    theme: MemeThemeId;
    stickers: MemeStickerId[];
    showCode: boolean;
  };
  club: ClubPlannerState;
  cophoto: CoPhotoState;
};

export function createInitialStudioState(theme: Theme): StudioUiState {
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const defaultModel = findStudioModel(DEFAULT_STUDIO_MODEL_ID);
  const defaultPreset = findNaiwaMemePreset("side_glance");
  return {
    category: "character",
    selectedModelId: defaultModel.id,
    lighting: theme === "light" ? "daylight" : "evening",
    autoRotate: !reducedMotion,
    localFile: null,
    lastStats: null,
    diy: {
      kind: "avatar",
      slug: defaultModel.id,
      displayName: "",
      displayNameCustom: false,
      subtitle: "",
      subtitleCustom: false,
      glbFile: "model.glb",
      targetHeightMeters: defaultModel.targetHeightMeters,
      locomotion: defaultModel.locomotion,
      slot: "None",
    },
    meme: {
      presetId: defaultPreset.id,
      caption: "",
      captionCustom: false,
      subtitle: "",
      subtitleCustom: false,
      theme: defaultPreset.defaultTheme,
      stickers: [...defaultPreset.defaultStickers],
      showCode: false,
    },
    club: createInitialClubPlannerState(),
    cophoto: createInitialCoPhotoState(),
  };
}

function isDiyKind(value: string): value is DiyKind {
  return value === "avatar" || value === "prop" || value === "accessory";
}

function isStudioLocomotion(value: string): value is StudioLocomotion {
  return (
    value === "BipedWaddle" ||
    value === "HumanoidStylized" ||
    value === "QuadrupedCat" ||
    value === "FloatingProp"
  );
}

function isDiyAccessorySlot(value: string): value is DiyAccessorySlot {
  return (
    value === "None" ||
    value === "Head" ||
    value === "Neck" ||
    value === "Back" ||
    value === "Hand"
  );
}

function locomotionLabel(copy: StudioCopy, mode: StudioLocomotion): string {
  switch (mode) {
    case "BipedWaddle":
      return copy.locomotionBipedWaddle;
    case "HumanoidStylized":
      return copy.locomotionHumanoidStylized;
    case "QuadrupedCat":
      return copy.locomotionQuadrupedCat;
    case "FloatingProp":
      return copy.locomotionFloatingProp;
  }
}

function slugErrorText(copy: StudioCopy, reason: SlugValidationError): string {
  switch (reason) {
    case "empty":
      return copy.slugErrorEmpty;
    case "too-short":
      return copy.slugErrorShort;
    case "too-long":
      return copy.slugErrorLong;
    case "invalid-chars":
      return copy.slugErrorChars;
  }
}

function themeLabel(copy: StudioCopy, theme: MemeThemeId): string {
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

function createPoseSvgNode(pose: NaiwaMemeId): Node | null {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(poseSvgMarkup(pose), "image/svg+xml");
  const root = parsed.documentElement;
  if (root.nodeName.toLowerCase() !== "svg") {
    return null;
  }
  return document.importNode(root, true);
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard !== undefined && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function renderStudio(
  main: HTMLElement,
  copy: SiteCopy,
  state: StudioUiState,
): () => void {
  const s = copy.studio;
  const numberFormat = new Intl.NumberFormat(copy.lang);
  let active = true;
  let viewer: StudioGlbViewer | null = null;
  let clubHandle: ClubPlannerHandle | null = null;
  let coPhotoHandle: CoPhotoSectionHandle | null = null;
  const pendingTimers = new Set<number>();

  const scheduleNoticeClear = (node: HTMLElement, delayMs: number): void => {
    const timerId = window.setTimeout(() => {
      pendingTimers.delete(timerId);
      if (active) {
        node.textContent = "";
      }
    }, delayMs);
    pendingTimers.add(timerId);
  };

  // --- Page Header ---
  const intro = el("section", "studio-intro");
  const kicker = el("p", "kicker");
  kicker.textContent = s.kicker;
  const heading = el("h1");
  heading.textContent = s.title;
  const lead = el("p", "lead");
  lead.textContent = s.lead;
  intro.append(kicker, heading, lead);

  // =========================================================================
  // Section 1: 3D Vinyl Showcase Stage
  // =========================================================================
  const showcaseSection = el("section", "block studio-section");
  const showcaseTitle = el("h2");
  showcaseTitle.textContent = s.showcaseTitle;
  const showcaseLead = el("p", "lead");
  showcaseLead.textContent = s.showcaseLead;

  const showcaseGrid = el("div", "studio-showcase-grid");

  // Stage frame + WebGL viewport + HUD overlays + docked controls
  const stageColumn = el("div", "studio-stage-column");
  const stageFrame = el("div", "studio-stage");
  const viewport = el("div", "studio-viewport");
  viewport.setAttribute("role", "region");
  viewport.setAttribute("aria-label", s.showcaseTitle);

  const stageOverlayStatus = el("div", "studio-stage-status");
  stageOverlayStatus.setAttribute("role", "status");
  stageOverlayStatus.setAttribute("aria-live", "polite");
  stageOverlayStatus.textContent = s.loadingModel;

  const stageErrorBanner = el("div", "studio-stage-error");
  stageErrorBanner.setAttribute("role", "alert");
  stageErrorBanner.hidden = true;
  const stageErrorText = el("p");
  const stageRetryBtn = el("button", "action secondary");
  stageRetryBtn.type = "button";
  stageRetryBtn.textContent = s.retryLoad;
  stageErrorBanner.append(stageErrorText, stageRetryBtn);

  const statsStrip = el("dl", "studio-stats-strip");
  const createStatItem = (
    label: string,
  ): { readonly dt: HTMLElement; readonly dd: HTMLElement } => {
    const wrap = el("div", "studio-stat");
    const dt = el("dt");
    dt.textContent = label;
    const dd = el("dd");
    dd.textContent = "--";
    wrap.append(dt, dd);
    statsStrip.append(wrap);
    return { dt, dd };
  };
  const statSource = createStatItem(s.statsSourceBuiltIn);
  const statTris = createStatItem(s.statsTriangles);
  const statMeshes = createStatItem(s.statsMeshes);
  const statHeight = createStatItem(s.statsHeight);

  const stageHint = el("p", "studio-stage-hint");
  stageHint.textContent = s.stageHint;

  stageFrame.append(viewport, stageOverlayStatus, stageErrorBanner, statsStrip, stageHint);

  // Stage toolbar: Lighting switcher + Auto-rotate + Reset view
  const stageToolbar = el("div", "studio-toolbar");
  const lightingGroup = el("div", "studio-control-group");
  lightingGroup.setAttribute("role", "group");
  lightingGroup.setAttribute("aria-label", s.lightingLabel);
  const lightingTitle = el("span", "studio-control-label");
  lightingTitle.textContent = s.lightingLabel;
  lightingGroup.append(lightingTitle);

  const lightingButtons = new Map<StudioLightingMode, HTMLButtonElement>();
  const lightingModes: readonly (readonly [StudioLightingMode, string])[] = [
    ["daylight", s.lightingDaylight],
    ["sunset", s.lightingSunset],
    ["evening", s.lightingEvening],
  ];
  for (const [mode, label] of lightingModes) {
    const btn = el("button", "studio-chip");
    btn.type = "button";
    btn.textContent = label;
    btn.setAttribute("aria-pressed", state.lighting === mode ? "true" : "false");
    btn.addEventListener("click", () => {
      state.lighting = mode;
      viewer?.setLighting(mode);
      clubHandle?.setLighting(mode);
      coPhotoHandle?.refresh3dCapture();
      for (const [otherMode, otherBtn] of lightingButtons) {
        otherBtn.setAttribute("aria-pressed", otherMode === mode ? "true" : "false");
      }
    });
    lightingButtons.set(mode, btn);
    lightingGroup.append(btn);
  }

  const cameraActions = el("div", "studio-control-group");
  const autoRotateBtn = el("button", "studio-chip");
  autoRotateBtn.type = "button";
  autoRotateBtn.textContent = s.autoRotate;
  autoRotateBtn.setAttribute("aria-pressed", state.autoRotate ? "true" : "false");
  autoRotateBtn.addEventListener("click", () => {
    state.autoRotate = !state.autoRotate;
    autoRotateBtn.setAttribute("aria-pressed", state.autoRotate ? "true" : "false");
    viewer?.setAutoRotate(state.autoRotate);
  });

  const resetViewBtn = el("button", "studio-chip");
  resetViewBtn.type = "button";
  resetViewBtn.textContent = s.resetView;
  resetViewBtn.addEventListener("click", () => {
    viewer?.resetCamera();
  });
  cameraActions.append(autoRotateBtn, resetViewBtn);

  stageToolbar.append(lightingGroup, cameraActions);
  stageColumn.append(stageFrame, stageToolbar);

  // Catalog Inspector Drawer
  const catalogColumn = el("div", "studio-catalog-column");
  const categoryTabs = el("div", "tabs studio-category-tabs");
  categoryTabs.setAttribute("role", "tablist");
  const categories: readonly (readonly [StudioCategoryFilter, string])[] = [
    ["character", s.categoryCharacter],
    ["wildlife", s.categoryWildlife],
    ["prop", s.categoryProp],
    ["all", s.categoryAll],
  ];
  const categoryTabButtons = new Map<StudioCategoryFilter, HTMLButtonElement>();
  const modelPillGrid = el("div", "studio-pill-grid");

  // Specimen Spec Panel
  const specCard = el("div", "studio-spec-card");
  const specName = el("h3");
  const specBody = el("p");
  const specMeta = el("dl", "studio-spec-meta");
  const specHeightDt = el("dt");
  specHeightDt.textContent = s.statsHeight;
  const specHeightDd = el("dd");
  const specLocoDt = el("dt");
  specLocoDt.textContent = s.locomotionLabel;
  const specLocoDd = el("dd");
  specMeta.append(specHeightDt, specHeightDd, specLocoDt, specLocoDd);

  const loadIntoDiyBtn = el("button", "action secondary");
  loadIntoDiyBtn.type = "button";
  loadIntoDiyBtn.textContent = s.useInDiy;
  specCard.append(specName, specBody, specMeta, loadIntoDiyBtn);

  catalogColumn.append(categoryTabs, modelPillGrid, specCard);
  showcaseGrid.append(stageColumn, catalogColumn);
  showcaseSection.append(showcaseTitle, showcaseLead, showcaseGrid);

  // =========================================================================
  // Section 2: Local .glb Dropzone & 1-Click DIY manifest.json Builder
  // =========================================================================
  const diySection = el("section", "block studio-section");
  const diyTitle = el("h2");
  diyTitle.textContent = s.diyTitle;
  const diyLead = el("p", "lead");
  diyLead.textContent = s.diyLead;

  const diyGrid = el("div", "studio-diy-grid");

  // Left: Dropzone + Budget check + Live manifest.json preview
  const diyLeft = el("div", "studio-diy-left");

  const dropzone = el("div", "studio-dropzone");
  const dropHeading = el("h3");
  dropHeading.textContent = s.dropTitle;
  const dropHint = el("p", "note");
  dropHint.textContent = s.dropHint;

  const fileInput = el("input");
  fileInput.type = "file";
  fileInput.accept = ".glb,.vrm,model/gltf-binary";
  fileInput.hidden = true;
  fileInput.id = "studio-glb-file";

  const dropActions = el("div", "actions studio-drop-actions");
  const dropBrowseBtn = el("button", "action secondary");
  dropBrowseBtn.type = "button";
  dropBrowseBtn.textContent = s.dropAction;
  dropBrowseBtn.addEventListener("click", () => {
    fileInput.click();
  });

  const returnBuiltInBtn = el("button", "action secondary");
  returnBuiltInBtn.type = "button";
  returnBuiltInBtn.textContent = s.dropReturnBuiltIn;
  returnBuiltInBtn.hidden = state.localFile === null;
  dropActions.append(dropBrowseBtn, returnBuiltInBtn);

  const dropStatus = el("p", "studio-drop-status");
  dropStatus.setAttribute("aria-live", "polite");
  const dropError = el("p", "form-error");
  dropError.setAttribute("role", "alert");
  dropError.hidden = true;

  dropzone.append(dropHeading, dropHint, fileInput, dropActions, dropStatus, dropError);

  // OpenCampus Triangle Budget panel
  const budgetBox = el("div", "studio-budget-box");
  const budgetHeader = el("div", "studio-budget-header");
  const budgetHeading = el("h3");
  budgetHeading.textContent = s.budgetTitle;
  const budgetBadge = el("span", "studio-budget-badge");
  budgetHeader.append(budgetHeading, budgetBadge);

  const budgetCountText = el("p", "studio-budget-count");
  const budgetTrack = el("div", "studio-budget-track");
  const budgetFill = el("div", "studio-budget-fill");
  budgetTrack.append(budgetFill);
  const budgetHintText = el("p", "note");
  budgetHintText.textContent = s.budgetHint;

  budgetBox.append(budgetHeader, budgetCountText, budgetTrack, budgetHintText);

  // Live manifest.json preview
  const previewWrap = el("div", "studio-code-wrap");
  const previewTitle = el("h3");
  previewTitle.textContent = s.manifestPreviewTitle;
  const manifestPre = el("pre", "studio-code");
  const manifestCode = el("code");
  manifestPre.append(manifestCode);
  previewWrap.append(previewTitle, manifestPre);

  diyLeft.append(dropzone, budgetBox, previewWrap);

  // Right: DIY Manifest Form
  const diyForm = el("div", "studio-form");

  const createField = (
    id: string,
    labelText: string,
    control: HTMLElement,
  ): HTMLElement => {
    const row = el("div", "studio-field");
    const label = el("label");
    label.htmlFor = id;
    label.textContent = labelText;
    control.id = id;
    row.append(label, control);
    return row;
  };

  const kindSelect = el("select");
  const kindOptions: readonly (readonly [DiyKind, string])[] = [
    ["avatar", s.kindAvatar],
    ["prop", s.kindProp],
    ["accessory", s.kindAccessory],
  ];
  for (const [val, text] of kindOptions) {
    const opt = el("option");
    opt.value = val;
    opt.textContent = text;
    kindSelect.append(opt);
  }
  kindSelect.value = state.diy.kind;

  const slugInput = el("input");
  slugInput.type = "text";
  slugInput.value = state.diy.slug;
  slugInput.placeholder = s.fieldSlugPlaceholder;
  slugInput.autocomplete = "off";
  slugInput.spellcheck = false;
  const slugHint = el("p", "studio-field-hint");
  slugHint.setAttribute("aria-live", "polite");

  const displayNameInput = el("input");
  displayNameInput.type = "text";
  displayNameInput.value = state.diy.displayNameCustom
    ? state.diy.displayName
    : s.defaultDiyDisplayName;

  const subtitleInput = el("input");
  subtitleInput.type = "text";
  subtitleInput.value = state.diy.subtitleCustom
    ? state.diy.subtitle
    : s.defaultDiySubtitle;

  const heightInput = el("input");
  heightInput.type = "number";
  heightInput.min = "0.1";
  heightInput.max = "10";
  heightInput.step = "0.05";
  heightInput.value = String(state.diy.targetHeightMeters);

  const locomotionSelect = el("select");
  const locomotionOptions: readonly (readonly [StudioLocomotion, string])[] = [
    ["BipedWaddle", s.locomotionBipedWaddle],
    ["HumanoidStylized", s.locomotionHumanoidStylized],
    ["QuadrupedCat", s.locomotionQuadrupedCat],
    ["FloatingProp", s.locomotionFloatingProp],
  ];
  for (const [val, text] of locomotionOptions) {
    const opt = el("option");
    opt.value = val;
    opt.textContent = text;
    locomotionSelect.append(opt);
  }
  locomotionSelect.value = state.diy.locomotion;

  const slotSelect = el("select");
  const slotOptions: readonly (readonly [DiyAccessorySlot, string])[] = [
    ["None", s.slotNone],
    ["Head", s.slotHead],
    ["Neck", s.slotNeck],
    ["Back", s.slotBack],
    ["Hand", s.slotHand],
  ];
  for (const [val, text] of slotOptions) {
    const opt = el("option");
    opt.value = val;
    opt.textContent = text;
    slotSelect.append(opt);
  }
  slotSelect.value = state.diy.slot;

  const slugRow = createField("diy-slug", s.fieldSlug, slugInput);
  slugRow.append(slugHint);
  const locomotionRow = createField("diy-locomotion", s.fieldLocomotion, locomotionSelect);
  const slotRow = createField("diy-slot", s.fieldSlot, slotSelect);

  const diyActions = el("div", "actions");
  const downloadManifestBtn = el("button", "action");
  downloadManifestBtn.type = "button";
  downloadManifestBtn.textContent = s.downloadManifest;

  const copyManifestBtn = el("button", "action secondary");
  copyManifestBtn.type = "button";
  copyManifestBtn.textContent = s.copyManifest;

  const diyCopyNotice = el("p", "studio-copy-notice");
  diyCopyNotice.setAttribute("aria-live", "polite");

  const diyFolderNote = el("p", "note");
  diyFolderNote.textContent = s.diyFolderNote;

  diyActions.append(downloadManifestBtn, copyManifestBtn);
  diyForm.append(
    createField("diy-kind", s.fieldKind, kindSelect),
    slugRow,
    createField("diy-display-name", s.fieldDisplayName, displayNameInput),
    createField("diy-subtitle", s.fieldSubtitle, subtitleInput),
    createField("diy-height", s.fieldHeight, heightInput),
    locomotionRow,
    slotRow,
    diyActions,
    diyCopyNotice,
    diyFolderNote,
  );

  diyGrid.append(diyLeft, diyForm);
  diySection.append(diyTitle, diyLead, diyGrid);

  // =========================================================================
  // Section 3: Interactive Customizable <div> Naiwa Meme Card Builder
  // =========================================================================
  const memeSection = el("section", "block studio-section");
  const memeTitle = el("h2");
  memeTitle.textContent = s.memeTitle;
  const memeLead = el("p", "lead");
  memeLead.textContent = s.memeLead;

  const memeGrid = el("div", "studio-meme-grid");
  const memeControls = el("div", "studio-meme-controls");

  // 6 Naiwa Meme Preset Buttons
  const presetsHeading = el("h3");
  presetsHeading.textContent = s.presetsLabel;
  const presetGrid = el("div", "studio-preset-grid");
  const presetButtons = new Map<NaiwaMemeId, HTMLButtonElement>();

  // Editable Caption & Subtitle
  const memeCaptionInput = el("input");
  memeCaptionInput.type = "text";
  memeCaptionInput.maxLength = 80;

  const memeSubtitleInput = el("input");
  memeSubtitleInput.type = "text";
  memeSubtitleInput.maxLength = 120;

  // 4 Sticker Chips
  const stickersHeading = el("h3");
  stickersHeading.textContent = s.stickersLabel;
  const stickerRow = el("div", "studio-chip-row");
  const stickerButtons = new Map<MemeStickerId, HTMLButtonElement>();

  // 4 Card Theme Styles
  const themesHeading = el("h3");
  themesHeading.textContent = s.themesLabel;
  const themeRow = el("div", "studio-chip-row");
  const themeButtons = new Map<MemeThemeId, HTMLButtonElement>();

  memeControls.append(
    presetsHeading,
    presetGrid,
    createField("meme-caption", s.captionLabel, memeCaptionInput),
    createField("meme-subtitle", s.subtitleLabel, memeSubtitleInput),
    stickersHeading,
    stickerRow,
    themesHeading,
    themeRow,
  );

  // Live Custom <div> Preview + Copyable HTML Snippet
  const memePreviewColumn = el("div", "studio-meme-preview-column");
  const memePreviewLabel = el("h3");
  memePreviewLabel.textContent = s.previewLabel;
  const memeStageBox = el("div", "studio-meme-stage");

  const memeCard = el("div", "meme-card");
  const memeCardHead = el("div", "meme-card-head");
  const memeCardBadge = el("span", "meme-card-badge");
  const memeCardSeal = el("span", "meme-card-seal");
  memeCardHead.append(memeCardBadge, memeCardSeal);

  const memeCardArt = el("div", "meme-card-art");
  const memeCardCaption = el("div", "meme-card-caption");
  const memeCardSubtitle = el("div", "meme-card-subtitle");
  const memeCardStickers = el("div", "meme-card-stickers");
  memeCard.append(
    memeCardHead,
    memeCardArt,
    memeCardCaption,
    memeCardSubtitle,
    memeCardStickers,
  );
  memeStageBox.append(memeCard);

  const memeActions = el("div", "actions");
  const copyHtmlBtn = el("button", "action");
  copyHtmlBtn.type = "button";
  copyHtmlBtn.textContent = s.copyHtmlAction;

  const toggleHtmlBtn = el("button", "action secondary");
  toggleHtmlBtn.type = "button";
  toggleHtmlBtn.textContent = state.meme.showCode ? s.toggleCodeHide : s.toggleCodeShow;
  toggleHtmlBtn.setAttribute("aria-expanded", state.meme.showCode ? "true" : "false");
  memeActions.append(copyHtmlBtn, toggleHtmlBtn);

  const memeCopyNotice = el("p", "studio-copy-notice");
  memeCopyNotice.setAttribute("aria-live", "polite");

  const memeCodePre = el("pre", "studio-code");
  memeCodePre.hidden = !state.meme.showCode;
  const memeCodeEl = el("code");
  memeCodePre.append(memeCodeEl);

  memePreviewColumn.append(
    memePreviewLabel,
    memeStageBox,
    memeActions,
    memeCopyNotice,
    memeCodePre,
  );

  memeGrid.append(memeControls, memePreviewColumn);
  memeSection.append(memeTitle, memeLead, memeGrid);

  // =========================================================================
  // Section 4: Interactive <div> & Live 3D Club Studio Room Designer
  // =========================================================================
  clubHandle = renderClubPlannerSection(s, state.club, state.lighting, {
    onPreviewModelInStage: (modelId) => {
      const targetModel = findStudioModel(modelId);
      state.selectedModelId = targetModel.id;
      state.localFile = null;
      if (state.category !== "all" && state.category !== targetModel.category) {
        state.category = targetModel.category;
        for (const [otherCat, otherBtn] of categoryTabButtons) {
          otherBtn.setAttribute(
            "aria-selected",
            otherCat === state.category ? "true" : "false",
          );
        }
      }
      renderModelPills();
      void loadSelectedCatalogModel();
      showcaseSection.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    onCopyText: (text, noticeNode) => {
      void copyTextToClipboard(text).then((copied) => {
        if (!active) {
          return;
        }
        noticeNode.textContent = copied ? s.copiedNotice : s.copyFailedNotice;
        scheduleNoticeClear(noticeNode, 3200);
      });
    },
    onDioramaSettled: () => {
      if (active) {
        coPhotoHandle?.refresh3dCapture();
      }
    },
  });

  // =========================================================================
  // Section 5: Real-Person x 3D Naiwa Co-Photo Booth
  // =========================================================================
  coPhotoHandle = renderCoPhotoSection(s, state.cophoto, {
    captureModelTransparent: (width, height) =>
      viewer !== null ? viewer.captureTransparentSnapshot(width, height) : null,
    captureClubRoom: (width, height) =>
      clubHandle !== null ? clubHandle.captureDioramaSnapshot(width, height) : null,
    getActiveModelLabel: () => {
      if (state.localFile !== null) {
        return stripModelExtension(state.localFile.name);
      }
      const activeModel = findStudioModel(state.selectedModelId);
      return s.models[activeModel.copyKey].name;
    },
  });

  main.append(
    intro,
    showcaseSection,
    diySection,
    memeSection,
    clubHandle.element,
    coPhotoHandle.element,
  );

  // =========================================================================
  // Reactive Sync Helpers
  // =========================================================================

  const updateBudgetDisplay = (): void => {
    const stats = state.lastStats;
    if (stats === null) {
      budgetBadge.textContent = "";
      budgetBadge.className = "studio-budget-badge";
      budgetCountText.textContent = s.budgetWaiting;
      budgetFill.style.width = "0%";
      budgetFill.dataset["state"] = "idle";
      return;
    }
    const check = checkTriangleBudget(state.diy.kind, stats.triangleCount);
    const pct = Math.min(100, Math.round(check.ratio * 100));
    budgetCountText.textContent = `${numberFormat.format(check.triangleCount)} / ${numberFormat.format(check.limit)} (${pct}%)`;
    budgetBadge.textContent = check.withinBudget ? s.budgetPass : s.budgetOver;
    budgetBadge.className = check.withinBudget
      ? "studio-budget-badge pass"
      : "studio-budget-badge over";
    budgetFill.style.width = `${pct}%`;
    budgetFill.dataset["state"] = check.withinBudget ? "pass" : "over";
  };

  const updateStatsDisplay = (stats: StudioModelStats | null): void => {
    const selectedModel = findStudioModel(state.selectedModelId);
    statSource.dt.textContent =
      state.localFile !== null ? s.statsSourceLocal : s.statsSourceBuiltIn;
    statHeight.dt.textContent =
      state.localFile !== null ? s.statsRawSize : s.statsHeight;
    if (stats === null) {
      statSource.dd.textContent =
        state.localFile !== null
          ? state.localFile.name
          : s.models[selectedModel.copyKey].name;
      statTris.dd.textContent = "--";
      statMeshes.dd.textContent = "--";
      statHeight.dd.textContent = `${selectedModel.targetHeightMeters.toFixed(2)} m`;
      updateBudgetDisplay();
      return;
    }
    statSource.dd.textContent = stats.sourceLabel;
    statTris.dd.textContent = numberFormat.format(stats.triangleCount);
    statMeshes.dd.textContent = numberFormat.format(stats.meshCount);
    statHeight.dd.textContent =
      state.localFile !== null
        ? `${stats.rawWidth.toFixed(2)} × ${stats.rawHeight.toFixed(2)} × ${stats.rawDepth.toFixed(2)}`
        : `${selectedModel.targetHeightMeters.toFixed(2)} m`;
    updateBudgetDisplay();
  };

  const getCurrentManifestJson = (): {
    readonly json: string;
    readonly slugValid: boolean;
    readonly filenameSlug: string;
  } => {
    const slugCheck = validateSlug(state.diy.slug);
    const displayName = state.diy.displayNameCustom
      ? state.diy.displayName
      : s.defaultDiyDisplayName;
    const subtitle = state.diy.subtitleCustom
      ? state.diy.subtitle
      : s.defaultDiySubtitle;
    const json = buildDiyManifestJson({
      slug: state.diy.slug,
      kind: state.diy.kind,
      displayName,
      subtitle,
      glbFile: state.diy.glbFile,
      targetHeightMeters: state.diy.targetHeightMeters,
      locomotion: state.diy.locomotion,
      slot: state.diy.slot,
    });
    return {
      json,
      slugValid: slugCheck.valid,
      filenameSlug: slugCheck.valid ? slugCheck.normalized : "custom-model",
    };
  };

  const updateDiyUi = (): void => {
    const slugCheck = validateSlug(state.diy.slug);
    if (slugCheck.valid) {
      slugHint.textContent = s.slugValid;
      slugHint.className = "studio-field-hint valid";
    } else {
      slugHint.textContent = slugErrorText(s, slugCheck.reason);
      slugHint.className = "studio-field-hint error";
    }
    slotSelect.disabled = state.diy.kind !== "accessory";
    slotRow.classList.toggle("muted", state.diy.kind !== "accessory");

    const { json, slugValid } = getCurrentManifestJson();
    manifestCode.textContent = json;
    downloadManifestBtn.disabled = !slugValid;
    updateBudgetDisplay();
  };

  const updateSpecCard = (): void => {
    const model = findStudioModel(state.selectedModelId);
    const modelCopy = s.models[model.copyKey];
    specName.textContent = modelCopy.name;
    specBody.textContent = modelCopy.body;
    specHeightDd.textContent = `${model.targetHeightMeters.toFixed(2)} m`;
    specLocoDd.textContent = locomotionLabel(s, model.locomotion);
  };

  const showStageLoading = (): void => {
    stageErrorBanner.hidden = true;
    stageOverlayStatus.hidden = false;
    stageOverlayStatus.textContent = s.loadingModel;
  };

  const showStageError = (message: string, allowRetry: boolean): void => {
    stageOverlayStatus.hidden = true;
    stageErrorText.textContent = message;
    stageRetryBtn.hidden = !allowRetry;
    stageErrorBanner.hidden = false;
  };

  const loadSelectedCatalogModel = async (): Promise<void> => {
    const model = findStudioModel(state.selectedModelId);
    const modelCopy = s.models[model.copyKey];
    state.localFile = null;
    returnBuiltInBtn.hidden = true;
    dropStatus.textContent = "";
    dropError.hidden = true;
    updateSpecCard();
    if (viewer === null) {
      state.lastStats = null;
      updateStatsDisplay(null);
      return;
    }
    showStageLoading();
    try {
      const stats = await viewer.loadUrl(model.glbPath, modelCopy.name);
      if (!active) {
        return;
      }
      state.lastStats = stats;
      stageOverlayStatus.hidden = true;
      stageErrorBanner.hidden = true;
      updateStatsDisplay(stats);
      coPhotoHandle?.refresh3dCapture();
    } catch (error) {
      if (!active) {
        return;
      }
      if (error instanceof StudioViewerError && error.message.includes("superseded")) {
        return;
      }
      if (error instanceof StudioViewerError && error.message.includes("aborted")) {
        return;
      }
      state.lastStats = null;
      updateStatsDisplay(null);
      showStageError(s.modelLoadError, true);
    }
  };

  const inspectLocalGlbFile = async (
    file: File,
    populateForm: boolean,
  ): Promise<void> => {
    dropError.hidden = true;
    dropStatus.textContent = "";
    const vrmDetected = isVrmFilename(file.name);
    state.diy.glbFile = resolveDiyModelFileName(file.name);
    if (vrmDetected) {
      state.diy.kind = "avatar";
      state.diy.slot = "None";
      state.diy.locomotion = "HumanoidStylized";
      kindSelect.value = "avatar";
      slotSelect.value = "None";
      locomotionSelect.value = "HumanoidStylized";
    }
    if (populateForm) {
      state.diy.slug = slugifyFilename(file.name);
      slugInput.value = state.diy.slug;
      const stemTitle = stripModelExtension(file.name)
        .replace(/[-_]+/g, " ")
        .trim();
      if (stemTitle.length > 0) {
        state.diy.displayName = stemTitle;
        state.diy.displayNameCustom = true;
        displayNameInput.value = stemTitle;
      }
    }
    updateDiyUi();

    if (viewer === null) {
      dropError.textContent = s.webglError;
      dropError.hidden = false;
      return;
    }

    showStageLoading();
    try {
      const stats = await viewer.loadFile(file);
      if (!active) {
        return;
      }
      state.localFile = file;
      state.lastStats = stats;
      stageOverlayStatus.hidden = true;
      stageErrorBanner.hidden = true;
      returnBuiltInBtn.hidden = false;
      dropStatus.textContent = `${s.dropLoadedPrefix}${file.name}`;
      updateStatsDisplay(stats);
      coPhotoHandle?.refresh3dCapture();
    } catch (error) {
      if (!active) {
        return;
      }
      state.localFile = null;
      state.lastStats = null;
      returnBuiltInBtn.hidden = true;
      updateStatsDisplay(null);
      const isInvalidMagic =
        error instanceof StudioViewerError && error.code === "invalid-glb";
      const message = isInvalidMagic ? s.dropInvalidFile : s.dropParseError;
      dropError.textContent = message;
      dropError.hidden = false;
      showStageError(message, false);
    }
  };

  const renderModelPills = (): void => {
    modelPillGrid.replaceChildren();
    const visibleModels = modelsForCategory(state.category);
    for (const model of visibleModels) {
      const pill = el("button", "studio-model-pill");
      pill.type = "button";
      const isSelected = state.localFile === null && model.id === state.selectedModelId;
      pill.setAttribute("aria-pressed", isSelected ? "true" : "false");

      const swatch = el("span", "studio-swatch");
      swatch.style.backgroundColor = model.defaultAccentHex;
      swatch.setAttribute("aria-hidden", "true");

      const labelWrap = el("span", "studio-pill-text");
      const nameSpan = el("span", "studio-pill-name");
      nameSpan.textContent = s.models[model.copyKey].name;
      const metaSpan = el("span", "studio-pill-meta");
      metaSpan.textContent = `${model.targetHeightMeters.toFixed(2)} m`;
      labelWrap.append(nameSpan, metaSpan);

      pill.append(swatch, labelWrap);
      pill.addEventListener("click", () => {
        state.selectedModelId = model.id;
        state.localFile = null;
        renderModelPills();
        void loadSelectedCatalogModel();
      });
      modelPillGrid.append(pill);
    }
  };

  // Wire Category Tabs
  for (const [cat, label] of categories) {
    const tab = el("button");
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", state.category === cat ? "true" : "false");
    tab.textContent = label;
    tab.addEventListener("click", () => {
      state.category = cat;
      for (const [otherCat, otherBtn] of categoryTabButtons) {
        otherBtn.setAttribute("aria-selected", otherCat === cat ? "true" : "false");
      }
      renderModelPills();
    });
    categoryTabButtons.set(cat, tab);
    categoryTabs.append(tab);
  }

  // Wire Load-into-DIY button
  loadIntoDiyBtn.addEventListener("click", () => {
    const model = findStudioModel(state.selectedModelId);
    const modelCopy = s.models[model.copyKey];
    state.diy.kind = model.category === "prop" ? "prop" : "avatar";
    state.diy.slug = model.id;
    state.diy.displayName = modelCopy.name;
    state.diy.displayNameCustom = true;
    state.diy.subtitle = modelCopy.body;
    state.diy.subtitleCustom = true;
    state.diy.glbFile = "model.glb";
    state.diy.targetHeightMeters = model.targetHeightMeters;
    state.diy.locomotion = model.locomotion;
    state.diy.slot = "None";

    kindSelect.value = state.diy.kind;
    slugInput.value = state.diy.slug;
    displayNameInput.value = state.diy.displayName;
    subtitleInput.value = state.diy.subtitle;
    heightInput.value = String(state.diy.targetHeightMeters);
    locomotionSelect.value = state.diy.locomotion;
    slotSelect.value = state.diy.slot;
    updateDiyUi();
    diySection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Wire Dropzone interactions
  const setDragging = (dragging: boolean): void => {
    dropzone.classList.toggle("dragging", dragging);
  };
  dropzone.addEventListener("dragenter", (event) => {
    event.preventDefault();
    setDragging(true);
  });
  dropzone.addEventListener("dragover", (event) => {
    event.preventDefault();
    setDragging(true);
  });
  dropzone.addEventListener("dragleave", (event) => {
    if (event.target === dropzone) {
      setDragging(false);
    }
  });
  dropzone.addEventListener("drop", (event) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer?.files[0];
    if (file !== undefined) {
      void inspectLocalGlbFile(file, true);
    }
  });
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file !== undefined) {
      void inspectLocalGlbFile(file, true);
      fileInput.value = "";
    }
  });
  returnBuiltInBtn.addEventListener("click", () => {
    state.localFile = null;
    renderModelPills();
    void loadSelectedCatalogModel();
  });

  // Wire DIY Form inputs
  kindSelect.addEventListener("change", () => {
    if (isDiyKind(kindSelect.value)) {
      state.diy.kind = kindSelect.value;
      if (state.diy.kind === "accessory" && state.diy.slot === "None") {
        state.diy.slot = "Head";
        slotSelect.value = "Head";
      } else if (state.diy.kind !== "accessory") {
        state.diy.slot = "None";
        slotSelect.value = "None";
      }
      if (state.diy.kind === "prop") {
        state.diy.locomotion = "FloatingProp";
        locomotionSelect.value = "FloatingProp";
      }
      updateDiyUi();
    }
  });
  slugInput.addEventListener("input", () => {
    state.diy.slug = slugInput.value;
    updateDiyUi();
  });
  displayNameInput.addEventListener("input", () => {
    state.diy.displayName = displayNameInput.value;
    state.diy.displayNameCustom = true;
    updateDiyUi();
  });
  subtitleInput.addEventListener("input", () => {
    state.diy.subtitle = subtitleInput.value;
    state.diy.subtitleCustom = true;
    updateDiyUi();
  });
  heightInput.addEventListener("input", () => {
    const parsed = Number(heightInput.value);
    if (Number.isFinite(parsed) && parsed > 0) {
      state.diy.targetHeightMeters = parsed;
      updateDiyUi();
    }
  });
  locomotionSelect.addEventListener("change", () => {
    if (isStudioLocomotion(locomotionSelect.value)) {
      state.diy.locomotion = locomotionSelect.value;
      updateDiyUi();
    }
  });
  slotSelect.addEventListener("change", () => {
    if (isDiyAccessorySlot(slotSelect.value)) {
      state.diy.slot = slotSelect.value;
      updateDiyUi();
    }
  });

  downloadManifestBtn.addEventListener("click", () => {
    const { json, slugValid } = getCurrentManifestJson();
    if (!slugValid) {
      return;
    }
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = el("a");
    link.href = objectUrl;
    link.download = "manifest.json";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  });

  copyManifestBtn.addEventListener("click", () => {
    const { json } = getCurrentManifestJson();
    void copyTextToClipboard(json).then((copied) => {
      if (!active) {
        return;
      }
      diyCopyNotice.textContent = copied ? s.copiedNotice : s.copyFailedNotice;
      scheduleNoticeClear(diyCopyNotice, 3200);
    });
  });

  // =========================================================================
  // Meme Card Builder Wiring
  // =========================================================================

  const resolveMemeCaption = (): string => {
    const presetCopy = s.presets[state.meme.presetId];
    return state.meme.captionCustom ? state.meme.caption : presetCopy.caption;
  };

  const resolveMemeSubtitle = (): string => {
    const presetCopy = s.presets[state.meme.presetId];
    return state.meme.subtitleCustom ? state.meme.subtitle : presetCopy.subtitle;
  };

  const getMemeSnippet = (): string => {
    const preset = findNaiwaMemePreset(state.meme.presetId);
    const presetCopy = s.presets[state.meme.presetId];
    const stickerLabels = state.meme.stickers.map((id) => s.stickers[id]);
    return buildMemeCardHtmlSnippet({
      pose: preset.id,
      sealCode: preset.sealCode,
      badge: presetCopy.badge,
      caption: resolveMemeCaption(),
      subtitle: resolveMemeSubtitle(),
      theme: state.meme.theme,
      stickerLabels,
    });
  };

  const renderMemePreview = (): void => {
    const preset = findNaiwaMemePreset(state.meme.presetId);
    const presetCopy = s.presets[state.meme.presetId];
    const palette = MEME_THEME_PALETTES[state.meme.theme];

    memeCard.style.setProperty("--meme-surface", palette.surface);
    memeCard.style.setProperty("--meme-inset", palette.inset);
    memeCard.style.setProperty("--meme-border", palette.border);
    memeCard.style.setProperty("--meme-ink", palette.ink);
    memeCard.style.setProperty("--meme-ink-soft", palette.inkSoft);
    memeCard.style.setProperty("--meme-accent", palette.accent);
    memeCard.style.setProperty("--meme-accent-ink", palette.accentInk);
    memeCard.style.setProperty("--meme-chip-bg", palette.chipBg);

    memeCardBadge.textContent = presetCopy.badge;
    memeCardSeal.textContent = preset.sealCode;

    memeCardArt.replaceChildren();
    const svgNode = createPoseSvgNode(preset.id);
    if (svgNode !== null) {
      memeCardArt.append(svgNode);
    }

    memeCardCaption.textContent = resolveMemeCaption();
    memeCardSubtitle.textContent = resolveMemeSubtitle();

    memeCardStickers.replaceChildren();
    for (const stickerId of state.meme.stickers) {
      const chip = el("span", "meme-card-chip");
      chip.textContent = s.stickers[stickerId];
      memeCardStickers.append(chip);
    }
    memeCardStickers.hidden = state.meme.stickers.length === 0;

    memeCodeEl.textContent = getMemeSnippet();

    for (const [id, btn] of presetButtons) {
      btn.setAttribute("aria-pressed", id === state.meme.presetId ? "true" : "false");
    }
    for (const [id, btn] of stickerButtons) {
      btn.setAttribute(
        "aria-pressed",
        state.meme.stickers.includes(id) ? "true" : "false",
      );
    }
    for (const [id, btn] of themeButtons) {
      btn.setAttribute("aria-pressed", id === state.meme.theme ? "true" : "false");
    }
  };

  for (const preset of NAIWA_MEME_PRESETS) {
    const btn = el("button", "studio-preset-btn");
    btn.type = "button";
    const codeSpan = el("span", "studio-preset-code");
    codeSpan.textContent = preset.sealCode;
    const nameSpan = el("span", "studio-preset-name");
    nameSpan.textContent = s.presets[preset.id].name;
    btn.append(codeSpan, nameSpan);
    btn.addEventListener("click", () => {
      state.meme.presetId = preset.id;
      state.meme.captionCustom = false;
      state.meme.subtitleCustom = false;
      state.meme.theme = preset.defaultTheme;
      state.meme.stickers = [...preset.defaultStickers];
      memeCaptionInput.value = s.presets[preset.id].caption;
      memeSubtitleInput.value = s.presets[preset.id].subtitle;
      renderMemePreview();
    });
    presetButtons.set(preset.id, btn);
    presetGrid.append(btn);
  }

  for (const stickerId of MEME_STICKER_IDS) {
    const btn = el("button", "studio-chip");
    btn.type = "button";
    btn.textContent = s.stickers[stickerId];
    btn.addEventListener("click", () => {
      if (state.meme.stickers.includes(stickerId)) {
        state.meme.stickers = state.meme.stickers.filter((id) => id !== stickerId);
      } else {
        state.meme.stickers = [...state.meme.stickers, stickerId];
      }
      renderMemePreview();
    });
    stickerButtons.set(stickerId, btn);
    stickerRow.append(btn);
  }

  for (const themeId of MEME_THEME_IDS) {
    const btn = el("button", "studio-chip studio-theme-chip");
    btn.type = "button";
    const swatch = el("span", "studio-swatch");
    swatch.style.backgroundColor = MEME_THEME_PALETTES[themeId].surface;
    swatch.style.borderColor = MEME_THEME_PALETTES[themeId].accent;
    swatch.setAttribute("aria-hidden", "true");
    const labelSpan = el("span");
    labelSpan.textContent = themeLabel(s, themeId);
    btn.append(swatch, labelSpan);
    btn.addEventListener("click", () => {
      state.meme.theme = themeId;
      renderMemePreview();
    });
    themeButtons.set(themeId, btn);
    themeRow.append(btn);
  }

  memeCaptionInput.value = resolveMemeCaption();
  memeSubtitleInput.value = resolveMemeSubtitle();
  memeCaptionInput.addEventListener("input", () => {
    state.meme.caption = memeCaptionInput.value;
    state.meme.captionCustom = true;
    renderMemePreview();
  });
  memeSubtitleInput.addEventListener("input", () => {
    state.meme.subtitle = memeSubtitleInput.value;
    state.meme.subtitleCustom = true;
    renderMemePreview();
  });

  copyHtmlBtn.addEventListener("click", () => {
    const html = getMemeSnippet();
    void copyTextToClipboard(html).then((copied) => {
      if (!active) {
        return;
      }
      memeCopyNotice.textContent = copied ? s.copiedNotice : s.copyFailedNotice;
      scheduleNoticeClear(memeCopyNotice, 3200);
    });
  });

  toggleHtmlBtn.addEventListener("click", () => {
    state.meme.showCode = !state.meme.showCode;
    memeCodePre.hidden = !state.meme.showCode;
    toggleHtmlBtn.textContent = state.meme.showCode
      ? s.toggleCodeHide
      : s.toggleCodeShow;
    toggleHtmlBtn.setAttribute("aria-expanded", state.meme.showCode ? "true" : "false");
  });

  stageRetryBtn.addEventListener("click", () => {
    if (state.localFile !== null) {
      void inspectLocalGlbFile(state.localFile, false);
    } else {
      void loadSelectedCatalogModel();
    }
  });

  // =========================================================================
  // Initialize UI & Mount WebGL Viewer
  // =========================================================================
  renderModelPills();
  updateSpecCard();
  updateDiyUi();
  renderMemePreview();

  try {
    viewer = new StudioGlbViewer(viewport, state.lighting, state.autoRotate, {
      onStats: (stats) => {
        if (!active) {
          return;
        }
        state.lastStats = stats;
        updateStatsDisplay(stats);
      },
      onError: (error) => {
        if (!active) {
          return;
        }
        if (error.code === "context-lost") {
          showStageError(s.webglError, false);
        }
      },
    });
  } catch (error) {
    viewer = null;
    if (error instanceof Error) {
      console.error(error.message);
    }
    showStageError(s.webglError, false);
    updateStatsDisplay(null);
  }

  if (viewer !== null) {
    if (state.localFile !== null) {
      void inspectLocalGlbFile(state.localFile, false);
    } else {
      void loadSelectedCatalogModel();
    }
  }

  return () => {
    active = false;
    for (const timerId of pendingTimers) {
      window.clearTimeout(timerId);
    }
    pendingTimers.clear();
    if (viewer !== null) {
      viewer.dispose();
      viewer = null;
    }
    if (clubHandle !== null) {
      clubHandle.dispose();
      clubHandle = null;
    }
    if (coPhotoHandle !== null) {
      coPhotoHandle.dispose();
      coPhotoHandle = null;
    }
  };
}
