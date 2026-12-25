/**
 * Bilingual UI copy contract and runtime boundary parser for Chinese and English JSON payloads.
 * Adjacent modules: copy-zh.json and copy-en.json hold all user-facing strings; page renderers consume SiteCopy.
 */
import copyEn from "./copy-en.json";
import copyZh from "./copy-zh.json";
import type {
  ClubFurnitureId,
  MemeStickerId,
  NaiwaMemeId,
  StudioModelCopyKey,
} from "./studio-catalog";

export type Locale = "zh" | "en";

export type NamedCopy = {
  readonly name: string;
  readonly body: string;
};

export type CampusCopy = {
  readonly id: string;
  readonly university: string;
  readonly name: string;
  readonly body: string;
  readonly image?: string;
  readonly imageAlt?: string;
  readonly imageCaption?: string;
};

export type ShowcaseShotCopy = {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
};

export type HomeShowcaseCopy = {
  readonly kicker: string;
  readonly title: string;
  readonly lead: string;
  readonly studioCta: string;
  readonly campusesCta: string;
  readonly shots: readonly ShowcaseShotCopy[];
  readonly highlights: readonly NamedCopy[];
};

export type MemePresetCopy = {
  readonly name: string;
  readonly badge: string;
  readonly caption: string;
  readonly subtitle: string;
};

export type ClubPlannerCopy = {
  readonly title: string;
  readonly lead: string;
  readonly presetsLabel: string;
  readonly presetGallery: string;
  readonly presetTeahouse: string;
  readonly presetCustomBadge: string;
  readonly clearRoom: string;
  readonly paletteLabel: string;
  readonly roomDimensionsBadge: string;
  readonly roomBoundsHint: string;
  readonly zoneNorthStage: string;
  readonly zoneCenterRug: string;
  readonly zoneSouthWindow: string;
  readonly zoneWestWindow: string;
  readonly zoneEastDoor: string;
  readonly emptyRoomTitle: string;
  readonly emptyRoomHint: string;
  readonly countLabel: string;
  readonly inspectorTitle: string;
  readonly inspectorEmpty: string;
  readonly fieldPosX: string;
  readonly fieldPosZ: string;
  readonly fieldRotation: string;
  readonly fieldScale: string;
  readonly rotatePlus45: string;
  readonly previewIn3d: string;
  readonly removeItem: string;
  readonly downloadLayout: string;
  readonly copyLayout: string;
  readonly toggleJsonShow: string;
  readonly toggleJsonHide: string;
  readonly installPathNote: string;
  readonly limitReachedNotice: string;
  readonly dioramaTitle: string;
  readonly dioramaHint: string;
  readonly dioramaResetView: string;
  readonly dioramaLoading: string;
  readonly dioramaError: string;
  readonly importLayout: string;
  readonly importSuccess: string;
  readonly importSkippedSuffix: string;
  readonly importErrorInvalidJson: string;
  readonly importErrorInvalidSchema: string;
  readonly importErrorEmpty: string;
  readonly furniture: Readonly<Record<ClubFurnitureId, string>>;
};

export type CoPhotoCopy = {
  readonly title: string;
  readonly lead: string;
  readonly layoutLabel: string;
  readonly layoutArCutout: string;
  readonly layoutTwinPolaroid: string;
  readonly layoutClubPostcard: string;
  readonly sourceLabel: string;
  readonly startWebcam: string;
  readonly stopWebcam: string;
  readonly uploadPhoto: string;
  readonly clearPhoto: string;
  readonly sync3dView: string;
  readonly mirrorSelfie: string;
  readonly positionSectionLabel: string;
  readonly sliderPosX: string;
  readonly sliderPosY: string;
  readonly sliderScale: string;
  readonly captionLabel: string;
  readonly captionPlaceholder: string;
  readonly defaultCaption: string;
  readonly themeLabel: string;
  readonly themeFoldbook: string;
  readonly themeInk: string;
  readonly themeCrimson: string;
  readonly themeMatcha: string;
  readonly privacyBadge: string;
  readonly downloadPng: string;
  readonly exportReadyNotice: string;
  readonly exportErrorNotice: string;
  readonly synced3dNotice: string;
  readonly sync3dUnavailableNotice: string;
  readonly webcamActiveNotice: string;
  readonly webcamStoppedNotice: string;
  readonly cameraDeniedError: string;
  readonly cameraUnavailableError: string;
  readonly photoLoadedPrefix: string;
  readonly photoInvalidError: string;
  readonly photoClearedNotice: string;
  readonly stageAriaLabel: string;
  readonly dragHintAr: string;
  readonly frameBadge: string;
  readonly sealStamp: string;
  readonly placeholderTitle: string;
  readonly placeholderHint: string;
  readonly windowPlayerLabel: string;
  readonly postcardSelfieTag: string;
  readonly modelWaitingHint: string;
  readonly clubWaitingHint: string;
  readonly activeModelPrefix: string;
};

export type StudioCopy = {
  readonly kicker: string;
  readonly title: string;
  readonly lead: string;
  readonly showcaseTitle: string;
  readonly showcaseLead: string;
  readonly categoryAll: string;
  readonly categoryCharacter: string;
  readonly categoryWildlife: string;
  readonly categoryProp: string;
  readonly lightingLabel: string;
  readonly lightingDaylight: string;
  readonly lightingSunset: string;
  readonly lightingEvening: string;
  readonly autoRotate: string;
  readonly resetView: string;
  readonly stageHint: string;
  readonly loadingModel: string;
  readonly modelLoadError: string;
  readonly webglError: string;
  readonly retryLoad: string;
  readonly statsTriangles: string;
  readonly statsMeshes: string;
  readonly statsHeight: string;
  readonly statsRawSize: string;
  readonly statsSourceBuiltIn: string;
  readonly statsSourceLocal: string;
  readonly locomotionLabel: string;
  readonly locomotionBipedWaddle: string;
  readonly locomotionHumanoidStylized: string;
  readonly locomotionQuadrupedCat: string;
  readonly locomotionFloatingProp: string;
  readonly useInDiy: string;
  readonly models: Readonly<Record<StudioModelCopyKey, NamedCopy>>;
  readonly diyTitle: string;
  readonly diyLead: string;
  readonly dropTitle: string;
  readonly dropHint: string;
  readonly dropAction: string;
  readonly dropInvalidFile: string;
  readonly dropParseError: string;
  readonly dropLoadedPrefix: string;
  readonly dropReturnBuiltIn: string;
  readonly budgetTitle: string;
  readonly budgetHint: string;
  readonly budgetPass: string;
  readonly budgetOver: string;
  readonly budgetWaiting: string;
  readonly fieldKind: string;
  readonly kindAvatar: string;
  readonly kindProp: string;
  readonly kindAccessory: string;
  readonly fieldSlug: string;
  readonly fieldSlugPlaceholder: string;
  readonly slugValid: string;
  readonly slugErrorEmpty: string;
  readonly slugErrorShort: string;
  readonly slugErrorLong: string;
  readonly slugErrorChars: string;
  readonly fieldDisplayName: string;
  readonly fieldSubtitle: string;
  readonly fieldHeight: string;
  readonly fieldLocomotion: string;
  readonly fieldSlot: string;
  readonly slotNone: string;
  readonly slotHead: string;
  readonly slotNeck: string;
  readonly slotBack: string;
  readonly slotHand: string;
  readonly manifestPreviewTitle: string;
  readonly downloadManifest: string;
  readonly copyManifest: string;
  readonly copiedNotice: string;
  readonly copyFailedNotice: string;
  readonly diyFolderNote: string;
  readonly defaultDiyDisplayName: string;
  readonly defaultDiySubtitle: string;
  readonly memeTitle: string;
  readonly memeLead: string;
  readonly presetsLabel: string;
  readonly captionLabel: string;
  readonly subtitleLabel: string;
  readonly stickersLabel: string;
  readonly themesLabel: string;
  readonly previewLabel: string;
  readonly copyHtmlAction: string;
  readonly toggleCodeShow: string;
  readonly toggleCodeHide: string;
  readonly themeFoldbook: string;
  readonly themeInk: string;
  readonly themeCrimson: string;
  readonly themeMatcha: string;
  readonly stickers: Readonly<Record<MemeStickerId, string>>;
  readonly presets: Readonly<Record<NaiwaMemeId, MemePresetCopy>>;
  readonly club: ClubPlannerCopy;
  readonly cophoto: CoPhotoCopy;
};

export type HistoryStatCopy = {
  readonly value: string;
  readonly label: string;
  readonly detail: string;
};

export type HistoryMottoCharCopy = {
  readonly glyph: string;
  readonly meaning: string;
};

export type HistoryChapterCopy = {
  readonly id: string;
  readonly number: string;
  readonly period: string;
  readonly title: string;
  readonly location: string;
  readonly milestone: string;
  readonly body: string;
};

export type HistoryCampusLineageCopy = {
  readonly id: string;
  readonly era: string;
  readonly name: string;
  readonly address: string;
  readonly tag: string;
  readonly body: string;
};

export type HistoryKeycapCopy = {
  readonly key: string;
  readonly label: string;
};

export type HistoryCopy = {
  readonly kicker: string;
  readonly title: string;
  readonly lead: string;
  readonly mottoKicker: string;
  readonly mottoTitle: string;
  readonly mottoSubtitle: string;
  readonly mottoProvenance: string;
  readonly mottoChars: readonly HistoryMottoCharCopy[];
  readonly statsAriaLabel: string;
  readonly stats: readonly HistoryStatCopy[];
  readonly galleryKicker: string;
  readonly galleryTitle: string;
  readonly galleryLead: string;
  readonly tablistAriaLabel: string;
  readonly chapterBadgeLabel: string;
  readonly locationLabel: string;
  readonly milestoneLabel: string;
  readonly prevChapter: string;
  readonly nextChapter: string;
  readonly chapters: readonly HistoryChapterCopy[];
  readonly campusesKicker: string;
  readonly campusesTitle: string;
  readonly campusesLead: string;
  readonly campuses: readonly HistoryCampusLineageCopy[];
  readonly callout3dBadge: string;
  readonly callout3dTitle: string;
  readonly callout3dBody: string;
  readonly callout3dKeycaps: readonly HistoryKeycapCopy[];
  readonly callout3dDownloadCta: string;
  readonly callout3dStudioCta: string;
  readonly cocreateBadge: string;
  readonly cocreateTitle: string;
  readonly cocreateBody: string;
  readonly cocreateSchools: readonly string[];
  readonly cocreateJoinCta: string;
  readonly cocreateCampusesCta: string;
  readonly disclaimerLabel: string;
  readonly disclaimerBody: string;
};

export type SiteCopy = {
  readonly lang: string;
  readonly title: string;
  readonly skip: string;
  readonly navHome: string;
  readonly navPlay: string;
  readonly navOnline: string;
  readonly navStudio: string;
  readonly navHistory: string;
  readonly navDownload: string;
  readonly navJoin: string;
  readonly navContact: string;
  readonly langZh: string;
  readonly langEn: string;
  readonly themeLight: string;
  readonly themeDark: string;
  readonly themeNight: string;
  readonly themeLabel: string;
  readonly heroKicker: string;
  readonly heroTitle: string;
  readonly heroBody: string;
  readonly heroAction: string;
  readonly heroOnline: string;
  readonly heroStudio: string;
  readonly heroNote: string;
  readonly homePlay: string;
  readonly homeJoin: string;
  readonly homeContact: string;
  readonly shotDayAlt: string;
  readonly shotDayCaption: string;
  readonly shotNightAlt: string;
  readonly homeShowcase: HomeShowcaseCopy;
  readonly spiritTitle: string;
  readonly spiritLead: string;
  readonly spiritBody: string;
  readonly sponsorTitle: string;
  readonly sponsorLead: string;
  readonly sponsorBody: string;
  readonly sponsorAction: string;
  readonly promoTitle: string;
  readonly promoLead: string;
  readonly promoItems: readonly NamedCopy[];
  readonly playTitle: string;
  readonly onlineTitle: string;
  readonly onlineFrameTitle: string;
  readonly onlineLead: string;
  readonly onlineNote: string;
  readonly onlineLoading: string;
  readonly onlineError: string;
  readonly onlineRetry: string;
  readonly onlineOpen: string;
  readonly documentHome: string;
  readonly documentPlay: string;
  readonly documentOnline: string;
  readonly documentStudio: string;
  readonly documentHistory: string;
  readonly documentDownload: string;
  readonly documentJoin: string;
  readonly documentContact: string;
  readonly modesTitle: string;
  readonly modesLead: string;
  readonly modes: readonly NamedCopy[];
  readonly travelTitle: string;
  readonly travelBody: string;
  readonly shotTravelAlt: string;
  readonly campusesTitle: string;
  readonly campusesLead: string;
  readonly campuses: readonly CampusCopy[];
  readonly shotJournalAlt: string;
  readonly shotJournalCaption: string;
  readonly downloadTitle: string;
  readonly downloadLead: string;
  readonly downloadEmpty: string;
  readonly downloadEmptyHint: string;
  readonly downloadLoading: string;
  readonly downloadError: string;
  readonly downloadRetry: string;
  readonly downloadAction: string;
  readonly downloadVersion: string;
  readonly downloadPlatform: string;
  readonly joinTitle: string;
  readonly joinLead: string;
  readonly joinItems: readonly NamedCopy[];
  readonly joinAction: string;
  readonly madeTitle: string;
  readonly madeBody: string;
  readonly contactTitle: string;
  readonly contactLead: string;
  readonly contactBody: string;
  readonly contactAction: string;
  readonly footerLicense: string;
  readonly imageError: string;
  readonly configError: string;
  readonly studio: StudioCopy;
  readonly history: HistoryCopy;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readRecord(record: Record<string, unknown>, key: string): Record<string, unknown> {
  const value = record[key];
  if (!isRecord(value)) {
    throw new Error(`copy section ${key} is missing`);
  }
  return value;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`copy field ${key} is missing`);
  }
  return value;
}

function readOptionalString(
  record: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`copy field ${key} is invalid`);
  }
  return value;
}

function readShowcaseShots(value: unknown, key: string): readonly ShowcaseShotCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`copy field ${key} is missing`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy ${key}[${index}] is invalid`);
    }
    return {
      src: readString(item, "src"),
      alt: readString(item, "alt"),
      caption: readString(item, "caption"),
    };
  });
}

function readHomeShowcaseCopy(record: Record<string, unknown>): HomeShowcaseCopy {
  const showcase = readRecord(record, "homeShowcase");
  return {
    kicker: readString(showcase, "kicker"),
    title: readString(showcase, "title"),
    lead: readString(showcase, "lead"),
    studioCta: readString(showcase, "studioCta"),
    campusesCta: readString(showcase, "campusesCta"),
    shots: readShowcaseShots(showcase["shots"], "homeShowcase.shots"),
    highlights: readNamedList(showcase["highlights"], "homeShowcase.highlights"),
  };
}

function readNamed(record: Record<string, unknown>, key: string): NamedCopy {
  const item = readRecord(record, key);
  return {
    name: readString(item, "name"),
    body: readString(item, "body"),
  };
}

function readMemePreset(record: Record<string, unknown>, key: string): MemePresetCopy {
  const item = readRecord(record, key);
  return {
    name: readString(item, "name"),
    badge: readString(item, "badge"),
    caption: readString(item, "caption"),
    subtitle: readString(item, "subtitle"),
  };
}

function readNamedList(value: unknown, key: string): readonly NamedCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`copy field ${key} is missing`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy ${key}[${index}] is invalid`);
    }
    return {
      name: readString(item, "name"),
      body: readString(item, "body"),
    };
  });
}

function readCampuses(value: unknown): readonly CampusCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("copy field campuses is missing");
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy campuses[${index}] is invalid`);
    }
    const image = readOptionalString(item, "image");
    const imageAlt = readOptionalString(item, "imageAlt");
    const imageCaption = readOptionalString(item, "imageCaption");
    return {
      id: readString(item, "id"),
      university: readString(item, "university"),
      name: readString(item, "name"),
      body: readString(item, "body"),
      ...(image !== undefined ? { image } : {}),
      ...(imageAlt !== undefined ? { imageAlt } : {}),
      ...(imageCaption !== undefined ? { imageCaption } : {}),
    };
  });
}

function readClubPlannerCopy(studio: Record<string, unknown>): ClubPlannerCopy {
  const club = readRecord(studio, "club");
  const furniture = readRecord(club, "furniture");

  return {
    title: readString(club, "title"),
    lead: readString(club, "lead"),
    presetsLabel: readString(club, "presetsLabel"),
    presetGallery: readString(club, "presetGallery"),
    presetTeahouse: readString(club, "presetTeahouse"),
    presetCustomBadge: readString(club, "presetCustomBadge"),
    clearRoom: readString(club, "clearRoom"),
    paletteLabel: readString(club, "paletteLabel"),
    roomDimensionsBadge: readString(club, "roomDimensionsBadge"),
    roomBoundsHint: readString(club, "roomBoundsHint"),
    zoneNorthStage: readString(club, "zoneNorthStage"),
    zoneCenterRug: readString(club, "zoneCenterRug"),
    zoneSouthWindow: readString(club, "zoneSouthWindow"),
    zoneWestWindow: readString(club, "zoneWestWindow"),
    zoneEastDoor: readString(club, "zoneEastDoor"),
    emptyRoomTitle: readString(club, "emptyRoomTitle"),
    emptyRoomHint: readString(club, "emptyRoomHint"),
    countLabel: readString(club, "countLabel"),
    inspectorTitle: readString(club, "inspectorTitle"),
    inspectorEmpty: readString(club, "inspectorEmpty"),
    fieldPosX: readString(club, "fieldPosX"),
    fieldPosZ: readString(club, "fieldPosZ"),
    fieldRotation: readString(club, "fieldRotation"),
    fieldScale: readString(club, "fieldScale"),
    rotatePlus45: readString(club, "rotatePlus45"),
    previewIn3d: readString(club, "previewIn3d"),
    removeItem: readString(club, "removeItem"),
    downloadLayout: readString(club, "downloadLayout"),
    copyLayout: readString(club, "copyLayout"),
    toggleJsonShow: readString(club, "toggleJsonShow"),
    toggleJsonHide: readString(club, "toggleJsonHide"),
    installPathNote: readString(club, "installPathNote"),
    limitReachedNotice: readString(club, "limitReachedNotice"),
    dioramaTitle: readString(club, "dioramaTitle"),
    dioramaHint: readString(club, "dioramaHint"),
    dioramaResetView: readString(club, "dioramaResetView"),
    dioramaLoading: readString(club, "dioramaLoading"),
    dioramaError: readString(club, "dioramaError"),
    importLayout: readString(club, "importLayout"),
    importSuccess: readString(club, "importSuccess"),
    importSkippedSuffix: readString(club, "importSkippedSuffix"),
    importErrorInvalidJson: readString(club, "importErrorInvalidJson"),
    importErrorInvalidSchema: readString(club, "importErrorInvalidSchema"),
    importErrorEmpty: readString(club, "importErrorEmpty"),
    furniture: {
      "prop.club_sofa": readString(furniture, "prop.club_sofa"),
      "prop.club_bookshelf": readString(furniture, "prop.club_bookshelf"),
      "prop.retro_coffee_table": readString(furniture, "prop.retro_coffee_table"),
      "prop.potted_plant": readString(furniture, "prop.potted_plant"),
      "prop.sakura_lantern": readString(furniture, "prop.sakura_lantern"),
      "prop.naiwa_martial": readString(furniture, "prop.naiwa_martial"),
      "prop.naiwa_sword_seal": readString(furniture, "prop.naiwa_sword_seal"),
      "prop.naiwa_panic": readString(furniture, "prop.naiwa_panic"),
      "prop.campus_bench": readString(furniture, "prop.campus_bench"),
      "prop.orange_cat_figure": readString(furniture, "prop.orange_cat_figure"),
    },
  };
}

function readCoPhotoCopy(studio: Record<string, unknown>): CoPhotoCopy {
  const cophoto = readRecord(studio, "cophoto");

  return {
    title: readString(cophoto, "title"),
    lead: readString(cophoto, "lead"),
    layoutLabel: readString(cophoto, "layoutLabel"),
    layoutArCutout: readString(cophoto, "layoutArCutout"),
    layoutTwinPolaroid: readString(cophoto, "layoutTwinPolaroid"),
    layoutClubPostcard: readString(cophoto, "layoutClubPostcard"),
    sourceLabel: readString(cophoto, "sourceLabel"),
    startWebcam: readString(cophoto, "startWebcam"),
    stopWebcam: readString(cophoto, "stopWebcam"),
    uploadPhoto: readString(cophoto, "uploadPhoto"),
    clearPhoto: readString(cophoto, "clearPhoto"),
    sync3dView: readString(cophoto, "sync3dView"),
    mirrorSelfie: readString(cophoto, "mirrorSelfie"),
    positionSectionLabel: readString(cophoto, "positionSectionLabel"),
    sliderPosX: readString(cophoto, "sliderPosX"),
    sliderPosY: readString(cophoto, "sliderPosY"),
    sliderScale: readString(cophoto, "sliderScale"),
    captionLabel: readString(cophoto, "captionLabel"),
    captionPlaceholder: readString(cophoto, "captionPlaceholder"),
    defaultCaption: readString(cophoto, "defaultCaption"),
    themeLabel: readString(cophoto, "themeLabel"),
    themeFoldbook: readString(cophoto, "themeFoldbook"),
    themeInk: readString(cophoto, "themeInk"),
    themeCrimson: readString(cophoto, "themeCrimson"),
    themeMatcha: readString(cophoto, "themeMatcha"),
    privacyBadge: readString(cophoto, "privacyBadge"),
    downloadPng: readString(cophoto, "downloadPng"),
    exportReadyNotice: readString(cophoto, "exportReadyNotice"),
    exportErrorNotice: readString(cophoto, "exportErrorNotice"),
    synced3dNotice: readString(cophoto, "synced3dNotice"),
    sync3dUnavailableNotice: readString(cophoto, "sync3dUnavailableNotice"),
    webcamActiveNotice: readString(cophoto, "webcamActiveNotice"),
    webcamStoppedNotice: readString(cophoto, "webcamStoppedNotice"),
    cameraDeniedError: readString(cophoto, "cameraDeniedError"),
    cameraUnavailableError: readString(cophoto, "cameraUnavailableError"),
    photoLoadedPrefix: readString(cophoto, "photoLoadedPrefix"),
    photoInvalidError: readString(cophoto, "photoInvalidError"),
    photoClearedNotice: readString(cophoto, "photoClearedNotice"),
    stageAriaLabel: readString(cophoto, "stageAriaLabel"),
    dragHintAr: readString(cophoto, "dragHintAr"),
    frameBadge: readString(cophoto, "frameBadge"),
    sealStamp: readString(cophoto, "sealStamp"),
    placeholderTitle: readString(cophoto, "placeholderTitle"),
    placeholderHint: readString(cophoto, "placeholderHint"),
    windowPlayerLabel: readString(cophoto, "windowPlayerLabel"),
    postcardSelfieTag: readString(cophoto, "postcardSelfieTag"),
    modelWaitingHint: readString(cophoto, "modelWaitingHint"),
    clubWaitingHint: readString(cophoto, "clubWaitingHint"),
    activeModelPrefix: readString(cophoto, "activeModelPrefix"),
  };
}

function readStudioCopy(record: Record<string, unknown>): StudioCopy {
  const studio = readRecord(record, "studio");
  const models = readRecord(studio, "models");
  const stickers = readRecord(studio, "stickers");
  const presets = readRecord(studio, "presets");

  return {
    kicker: readString(studio, "kicker"),
    title: readString(studio, "title"),
    lead: readString(studio, "lead"),
    showcaseTitle: readString(studio, "showcaseTitle"),
    showcaseLead: readString(studio, "showcaseLead"),
    categoryAll: readString(studio, "categoryAll"),
    categoryCharacter: readString(studio, "categoryCharacter"),
    categoryWildlife: readString(studio, "categoryWildlife"),
    categoryProp: readString(studio, "categoryProp"),
    lightingLabel: readString(studio, "lightingLabel"),
    lightingDaylight: readString(studio, "lightingDaylight"),
    lightingSunset: readString(studio, "lightingSunset"),
    lightingEvening: readString(studio, "lightingEvening"),
    autoRotate: readString(studio, "autoRotate"),
    resetView: readString(studio, "resetView"),
    stageHint: readString(studio, "stageHint"),
    loadingModel: readString(studio, "loadingModel"),
    modelLoadError: readString(studio, "modelLoadError"),
    webglError: readString(studio, "webglError"),
    retryLoad: readString(studio, "retryLoad"),
    statsTriangles: readString(studio, "statsTriangles"),
    statsMeshes: readString(studio, "statsMeshes"),
    statsHeight: readString(studio, "statsHeight"),
    statsRawSize: readString(studio, "statsRawSize"),
    statsSourceBuiltIn: readString(studio, "statsSourceBuiltIn"),
    statsSourceLocal: readString(studio, "statsSourceLocal"),
    locomotionLabel: readString(studio, "locomotionLabel"),
    locomotionBipedWaddle: readString(studio, "locomotionBipedWaddle"),
    locomotionHumanoidStylized: readString(studio, "locomotionHumanoidStylized"),
    locomotionQuadrupedCat: readString(studio, "locomotionQuadrupedCat"),
    locomotionFloatingProp: readString(studio, "locomotionFloatingProp"),
    useInDiy: readString(studio, "useInDiy"),
    models: {
      naiwa_classic: readNamed(models, "naiwa_classic"),
      naiwa_naidan: readNamed(models, "naiwa_naidan"),
      naiwa_youth: readNamed(models, "naiwa_youth"),
      naiwa_dapper: readNamed(models, "naiwa_dapper"),
      naiwa_naishu: readNamed(models, "naiwa_naishu"),
      naiwa_naidou: readNamed(models, "naiwa_naidou"),
      naiwa_naifen: readNamed(models, "naiwa_naifen"),
      cat_orange: readNamed(models, "cat_orange"),
      cat_teal: readNamed(models, "cat_teal"),
      cat_snow: readNamed(models, "cat_snow"),
      cat_inkwell: readNamed(models, "cat_inkwell"),
      matcha_cat: readNamed(models, "matcha_cat"),
      wildlife_mallard: readNamed(models, "wildlife_mallard"),
      wildlife_koi: readNamed(models, "wildlife_koi"),
      wildlife_black_swan: readNamed(models, "wildlife_black_swan"),
      wildlife_white_goose: readNamed(models, "wildlife_white_goose"),
      wildlife_squirrel: readNamed(models, "wildlife_squirrel"),
      wildlife_pigeon: readNamed(models, "wildlife_pigeon"),
      prop_mortarboard: readNamed(models, "prop_mortarboard"),
      prop_check_sign: readNamed(models, "prop_check_sign"),
      prop_naiwa_martial: readNamed(models, "prop_naiwa_martial"),
      prop_naiwa_panic: readNamed(models, "prop_naiwa_panic"),
      prop_naiwa_sword_seal: readNamed(models, "prop_naiwa_sword_seal"),
      prop_campus_bench: readNamed(models, "prop_campus_bench"),
      prop_club_sofa: readNamed(models, "prop_club_sofa"),
      prop_club_bookshelf: readNamed(models, "prop_club_bookshelf"),
      prop_retro_coffee_table: readNamed(models, "prop_retro_coffee_table"),
      prop_sakura_lantern: readNamed(models, "prop_sakura_lantern"),
      prop_potted_plant: readNamed(models, "prop_potted_plant"),
    },
    diyTitle: readString(studio, "diyTitle"),
    diyLead: readString(studio, "diyLead"),
    dropTitle: readString(studio, "dropTitle"),
    dropHint: readString(studio, "dropHint"),
    dropAction: readString(studio, "dropAction"),
    dropInvalidFile: readString(studio, "dropInvalidFile"),
    dropParseError: readString(studio, "dropParseError"),
    dropLoadedPrefix: readString(studio, "dropLoadedPrefix"),
    dropReturnBuiltIn: readString(studio, "dropReturnBuiltIn"),
    budgetTitle: readString(studio, "budgetTitle"),
    budgetHint: readString(studio, "budgetHint"),
    budgetPass: readString(studio, "budgetPass"),
    budgetOver: readString(studio, "budgetOver"),
    budgetWaiting: readString(studio, "budgetWaiting"),
    fieldKind: readString(studio, "fieldKind"),
    kindAvatar: readString(studio, "kindAvatar"),
    kindProp: readString(studio, "kindProp"),
    kindAccessory: readString(studio, "kindAccessory"),
    fieldSlug: readString(studio, "fieldSlug"),
    fieldSlugPlaceholder: readString(studio, "fieldSlugPlaceholder"),
    slugValid: readString(studio, "slugValid"),
    slugErrorEmpty: readString(studio, "slugErrorEmpty"),
    slugErrorShort: readString(studio, "slugErrorShort"),
    slugErrorLong: readString(studio, "slugErrorLong"),
    slugErrorChars: readString(studio, "slugErrorChars"),
    fieldDisplayName: readString(studio, "fieldDisplayName"),
    fieldSubtitle: readString(studio, "fieldSubtitle"),
    fieldHeight: readString(studio, "fieldHeight"),
    fieldLocomotion: readString(studio, "fieldLocomotion"),
    fieldSlot: readString(studio, "fieldSlot"),
    slotNone: readString(studio, "slotNone"),
    slotHead: readString(studio, "slotHead"),
    slotNeck: readString(studio, "slotNeck"),
    slotBack: readString(studio, "slotBack"),
    slotHand: readString(studio, "slotHand"),
    manifestPreviewTitle: readString(studio, "manifestPreviewTitle"),
    downloadManifest: readString(studio, "downloadManifest"),
    copyManifest: readString(studio, "copyManifest"),
    copiedNotice: readString(studio, "copiedNotice"),
    copyFailedNotice: readString(studio, "copyFailedNotice"),
    diyFolderNote: readString(studio, "diyFolderNote"),
    defaultDiyDisplayName: readString(studio, "defaultDiyDisplayName"),
    defaultDiySubtitle: readString(studio, "defaultDiySubtitle"),
    memeTitle: readString(studio, "memeTitle"),
    memeLead: readString(studio, "memeLead"),
    presetsLabel: readString(studio, "presetsLabel"),
    captionLabel: readString(studio, "captionLabel"),
    subtitleLabel: readString(studio, "subtitleLabel"),
    stickersLabel: readString(studio, "stickersLabel"),
    themesLabel: readString(studio, "themesLabel"),
    previewLabel: readString(studio, "previewLabel"),
    copyHtmlAction: readString(studio, "copyHtmlAction"),
    toggleCodeShow: readString(studio, "toggleCodeShow"),
    toggleCodeHide: readString(studio, "toggleCodeHide"),
    themeFoldbook: readString(studio, "themeFoldbook"),
    themeInk: readString(studio, "themeInk"),
    themeCrimson: readString(studio, "themeCrimson"),
    themeMatcha: readString(studio, "themeMatcha"),
    stickers: {
      paper_seal: readString(stickers, "paper_seal"),
      campus_pass: readString(stickers, "campus_pass"),
      vinyl_stamp: readString(stickers, "vinyl_stamp"),
      study_star: readString(stickers, "study_star"),
    },
    presets: {
      side_glance: readMemePreset(presets, "side_glance"),
      belly_laugh: readMemePreset(presets, "belly_laugh"),
      martial_stance: readMemePreset(presets, "martial_stance"),
      head_clutch_shock: readMemePreset(presets, "head_clutch_shock"),
      youth_head_tilt: readMemePreset(presets, "youth_head_tilt"),
      sword_seal: readMemePreset(presets, "sword_seal"),
    },
    club: readClubPlannerCopy(studio),
    cophoto: readCoPhotoCopy(studio),
  };
}

function readStringList(value: unknown, key: string): readonly string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`copy field ${key} is missing`);
  }
  return value.map((item, index) => {
    if (typeof item !== "string" || item.length === 0) {
      throw new Error(`copy ${key}[${index}] is invalid`);
    }
    return item;
  });
}

function readHistoryStats(value: unknown): readonly HistoryStatCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("copy field history.stats is missing");
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy history.stats[${index}] is invalid`);
    }
    return {
      value: readString(item, "value"),
      label: readString(item, "label"),
      detail: readString(item, "detail"),
    };
  });
}

function readHistoryMottoChars(value: unknown): readonly HistoryMottoCharCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("copy field history.mottoChars is missing");
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy history.mottoChars[${index}] is invalid`);
    }
    return {
      glyph: readString(item, "glyph"),
      meaning: readString(item, "meaning"),
    };
  });
}

function readHistoryChapters(value: unknown): readonly HistoryChapterCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("copy field history.chapters is missing");
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy history.chapters[${index}] is invalid`);
    }
    return {
      id: readString(item, "id"),
      number: readString(item, "number"),
      period: readString(item, "period"),
      title: readString(item, "title"),
      location: readString(item, "location"),
      milestone: readString(item, "milestone"),
      body: readString(item, "body"),
    };
  });
}

function readHistoryCampuses(value: unknown): readonly HistoryCampusLineageCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("copy field history.campuses is missing");
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy history.campuses[${index}] is invalid`);
    }
    return {
      id: readString(item, "id"),
      era: readString(item, "era"),
      name: readString(item, "name"),
      address: readString(item, "address"),
      tag: readString(item, "tag"),
      body: readString(item, "body"),
    };
  });
}

function readHistoryKeycaps(value: unknown): readonly HistoryKeycapCopy[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("copy field history.callout3dKeycaps is missing");
  }
  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`copy history.callout3dKeycaps[${index}] is invalid`);
    }
    return {
      key: readString(item, "key"),
      label: readString(item, "label"),
    };
  });
}

function readHistoryCopy(record: Record<string, unknown>): HistoryCopy {
  const history = readRecord(record, "history");
  return {
    kicker: readString(history, "kicker"),
    title: readString(history, "title"),
    lead: readString(history, "lead"),
    mottoKicker: readString(history, "mottoKicker"),
    mottoTitle: readString(history, "mottoTitle"),
    mottoSubtitle: readString(history, "mottoSubtitle"),
    mottoProvenance: readString(history, "mottoProvenance"),
    mottoChars: readHistoryMottoChars(history["mottoChars"]),
    statsAriaLabel: readString(history, "statsAriaLabel"),
    stats: readHistoryStats(history["stats"]),
    galleryKicker: readString(history, "galleryKicker"),
    galleryTitle: readString(history, "galleryTitle"),
    galleryLead: readString(history, "galleryLead"),
    tablistAriaLabel: readString(history, "tablistAriaLabel"),
    chapterBadgeLabel: readString(history, "chapterBadgeLabel"),
    locationLabel: readString(history, "locationLabel"),
    milestoneLabel: readString(history, "milestoneLabel"),
    prevChapter: readString(history, "prevChapter"),
    nextChapter: readString(history, "nextChapter"),
    chapters: readHistoryChapters(history["chapters"]),
    campusesKicker: readString(history, "campusesKicker"),
    campusesTitle: readString(history, "campusesTitle"),
    campusesLead: readString(history, "campusesLead"),
    campuses: readHistoryCampuses(history["campuses"]),
    callout3dBadge: readString(history, "callout3dBadge"),
    callout3dTitle: readString(history, "callout3dTitle"),
    callout3dBody: readString(history, "callout3dBody"),
    callout3dKeycaps: readHistoryKeycaps(history["callout3dKeycaps"]),
    callout3dDownloadCta: readString(history, "callout3dDownloadCta"),
    callout3dStudioCta: readString(history, "callout3dStudioCta"),
    cocreateBadge: readString(history, "cocreateBadge"),
    cocreateTitle: readString(history, "cocreateTitle"),
    cocreateBody: readString(history, "cocreateBody"),
    cocreateSchools: readStringList(history["cocreateSchools"], "history.cocreateSchools"),
    cocreateJoinCta: readString(history, "cocreateJoinCta"),
    cocreateCampusesCta: readString(history, "cocreateCampusesCta"),
    disclaimerLabel: readString(history, "disclaimerLabel"),
    disclaimerBody: readString(history, "disclaimerBody"),
  };
}

export function parseCopy(value: unknown): SiteCopy {
  if (!isRecord(value)) {
    throw new Error("copy payload is invalid");
  }
  return {
    lang: readString(value, "lang"),
    title: readString(value, "title"),
    skip: readString(value, "skip"),
    navHome: readString(value, "navHome"),
    navPlay: readString(value, "navPlay"),
    navOnline: readString(value, "navOnline"),
    navStudio: readString(value, "navStudio"),
    navHistory: readString(value, "navHistory"),
    navDownload: readString(value, "navDownload"),
    navJoin: readString(value, "navJoin"),
    navContact: readString(value, "navContact"),
    langZh: readString(value, "langZh"),
    langEn: readString(value, "langEn"),
    themeLight: readString(value, "themeLight"),
    themeDark: readString(value, "themeDark"),
    themeNight: readString(value, "themeNight"),
    themeLabel: readString(value, "themeLabel"),
    heroKicker: readString(value, "heroKicker"),
    heroTitle: readString(value, "heroTitle"),
    heroBody: readString(value, "heroBody"),
    heroAction: readString(value, "heroAction"),
    heroOnline: readString(value, "heroOnline"),
    heroStudio: readString(value, "heroStudio"),
    heroNote: readString(value, "heroNote"),
    homePlay: readString(value, "homePlay"),
    homeJoin: readString(value, "homeJoin"),
    homeContact: readString(value, "homeContact"),
    shotDayAlt: readString(value, "shotDayAlt"),
    shotDayCaption: readString(value, "shotDayCaption"),
    shotNightAlt: readString(value, "shotNightAlt"),
    homeShowcase: readHomeShowcaseCopy(value),
    spiritTitle: readString(value, "spiritTitle"),
    spiritLead: readString(value, "spiritLead"),
    spiritBody: readString(value, "spiritBody"),
    sponsorTitle: readString(value, "sponsorTitle"),
    sponsorLead: readString(value, "sponsorLead"),
    sponsorBody: readString(value, "sponsorBody"),
    sponsorAction: readString(value, "sponsorAction"),
    promoTitle: readString(value, "promoTitle"),
    promoLead: readString(value, "promoLead"),
    promoItems: readNamedList(value["promoItems"], "promoItems"),
    playTitle: readString(value, "playTitle"),
    onlineTitle: readString(value, "onlineTitle"),
    onlineFrameTitle: readString(value, "onlineFrameTitle"),
    onlineLead: readString(value, "onlineLead"),
    onlineNote: readString(value, "onlineNote"),
    onlineLoading: readString(value, "onlineLoading"),
    onlineError: readString(value, "onlineError"),
    onlineRetry: readString(value, "onlineRetry"),
    onlineOpen: readString(value, "onlineOpen"),
    documentHome: readString(value, "documentHome"),
    documentPlay: readString(value, "documentPlay"),
    documentOnline: readString(value, "documentOnline"),
    documentStudio: readString(value, "documentStudio"),
    documentHistory: readString(value, "documentHistory"),
    documentDownload: readString(value, "documentDownload"),
    documentJoin: readString(value, "documentJoin"),
    documentContact: readString(value, "documentContact"),
    modesTitle: readString(value, "modesTitle"),
    modesLead: readString(value, "modesLead"),
    modes: readNamedList(value["modes"], "modes"),
    travelTitle: readString(value, "travelTitle"),
    travelBody: readString(value, "travelBody"),
    shotTravelAlt: readString(value, "shotTravelAlt"),
    campusesTitle: readString(value, "campusesTitle"),
    campusesLead: readString(value, "campusesLead"),
    campuses: readCampuses(value["campuses"]),
    shotJournalAlt: readString(value, "shotJournalAlt"),
    shotJournalCaption: readString(value, "shotJournalCaption"),
    downloadTitle: readString(value, "downloadTitle"),
    downloadLead: readString(value, "downloadLead"),
    downloadEmpty: readString(value, "downloadEmpty"),
    downloadEmptyHint: readString(value, "downloadEmptyHint"),
    downloadLoading: readString(value, "downloadLoading"),
    downloadError: readString(value, "downloadError"),
    downloadRetry: readString(value, "downloadRetry"),
    downloadAction: readString(value, "downloadAction"),
    downloadVersion: readString(value, "downloadVersion"),
    downloadPlatform: readString(value, "downloadPlatform"),
    joinTitle: readString(value, "joinTitle"),
    joinLead: readString(value, "joinLead"),
    joinItems: readNamedList(value["joinItems"], "joinItems"),
    joinAction: readString(value, "joinAction"),
    madeTitle: readString(value, "madeTitle"),
    madeBody: readString(value, "madeBody"),
    contactTitle: readString(value, "contactTitle"),
    contactLead: readString(value, "contactLead"),
    contactBody: readString(value, "contactBody"),
    contactAction: readString(value, "contactAction"),
    footerLicense: readString(value, "footerLicense"),
    imageError: readString(value, "imageError"),
    configError: readString(value, "configError"),
    studio: readStudioCopy(value),
    history: readHistoryCopy(value),
  };
}

export function copyFor(locale: Locale): SiteCopy {
  return locale === "zh" ? parseCopy(copyZh) : parseCopy(copyEn);
}
