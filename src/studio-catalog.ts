/**
 * Static 29-model catalog definitions, VRM/GLB container helpers, Unity DiyValidator
 * manifest generation, triangle budget validation, and safe Naiwa meme card HTML serialization
 * for the 3D Studio page. Adjacent modules: studio-viewer renders binary glTF 2.0 (.glb/.vrm),
 * studio-club-planner designs 3D Club Studio room layouts, and studio-page wires the UI.
 */

export type StudioModelCategory = "character" | "wildlife" | "prop";

export type StudioCategoryFilter = "all" | StudioModelCategory;

export type StudioLocomotion =
  | "BipedWaddle"
  | "HumanoidStylized"
  | "QuadrupedCat"
  | "FloatingProp";

export type DiyModelFileName = "model.glb" | "model.vrm";

export type StudioModelCopyKey =
  | "naiwa_classic"
  | "naiwa_naidan"
  | "naiwa_youth"
  | "naiwa_dapper"
  | "naiwa_naishu"
  | "naiwa_naidou"
  | "naiwa_naifen"
  | "cat_orange"
  | "cat_teal"
  | "cat_snow"
  | "cat_inkwell"
  | "matcha_cat"
  | "wildlife_mallard"
  | "wildlife_koi"
  | "wildlife_black_swan"
  | "wildlife_white_goose"
  | "wildlife_squirrel"
  | "wildlife_pigeon"
  | "prop_mortarboard"
  | "prop_check_sign"
  | "prop_naiwa_martial"
  | "prop_naiwa_panic"
  | "prop_naiwa_sword_seal"
  | "prop_campus_bench"
  | "prop_club_sofa"
  | "prop_club_bookshelf"
  | "prop_retro_coffee_table"
  | "prop_sakura_lantern"
  | "prop_potted_plant";

export type ClubFurnitureId =
  | "prop.club_sofa"
  | "prop.club_bookshelf"
  | "prop.retro_coffee_table"
  | "prop.potted_plant"
  | "prop.sakura_lantern"
  | "prop.naiwa_martial"
  | "prop.naiwa_sword_seal"
  | "prop.naiwa_panic"
  | "prop.campus_bench"
  | "prop.orange_cat_figure";

export type StudioModelEntry = {
  readonly id: StudioModelCopyKey;
  readonly glbPath: string;
  readonly category: StudioModelCategory;
  readonly targetHeightMeters: number;
  readonly locomotion: StudioLocomotion;
  readonly defaultAccentHex: string;
  readonly copyKey: StudioModelCopyKey;
};

export const DEFAULT_STUDIO_MODEL_ID: StudioModelCopyKey = "naiwa_classic";

export const STUDIO_MODELS: readonly StudioModelEntry[] = [
  // Characters (12)
  {
    id: "naiwa_classic",
    glbPath: "./models/naiwa_classic.glb",
    category: "character",
    targetHeightMeters: 0.92,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#f0b232",
    copyKey: "naiwa_classic",
  },
  {
    id: "naiwa_naidan",
    glbPath: "./models/naiwa_naidan.glb",
    category: "character",
    targetHeightMeters: 0.72,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#e8c458",
    copyKey: "naiwa_naidan",
  },
  {
    id: "naiwa_youth",
    glbPath: "./models/naiwa_youth.glb",
    category: "character",
    targetHeightMeters: 0.76,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#78a56a",
    copyKey: "naiwa_youth",
  },
  {
    id: "naiwa_dapper",
    glbPath: "./models/naiwa_dapper.glb",
    category: "character",
    targetHeightMeters: 0.94,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#4a352c",
    copyKey: "naiwa_dapper",
  },
  {
    id: "naiwa_naishu",
    glbPath: "./models/naiwa_naishu.glb",
    category: "character",
    targetHeightMeters: 0.72,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#f7c443",
    copyKey: "naiwa_naishu",
  },
  {
    id: "naiwa_naidou",
    glbPath: "./models/naiwa_naidou.glb",
    category: "character",
    targetHeightMeters: 0.62,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#f5d64b",
    copyKey: "naiwa_naidou",
  },
  {
    id: "naiwa_naifen",
    glbPath: "./models/naiwa_naifen.glb",
    category: "character",
    targetHeightMeters: 0.92,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#eaa3b3",
    copyKey: "naiwa_naifen",
  },
  {
    id: "cat_orange",
    glbPath: "./models/cat_orange.glb",
    category: "character",
    targetHeightMeters: 0.95,
    locomotion: "QuadrupedCat",
    defaultAccentHex: "#d98236",
    copyKey: "cat_orange",
  },
  {
    id: "cat_teal",
    glbPath: "./models/cat_teal.glb",
    category: "character",
    targetHeightMeters: 0.95,
    locomotion: "QuadrupedCat",
    defaultAccentHex: "#2e7d7b",
    copyKey: "cat_teal",
  },
  {
    id: "cat_snow",
    glbPath: "./models/cat_snow.glb",
    category: "character",
    targetHeightMeters: 0.95,
    locomotion: "QuadrupedCat",
    defaultAccentHex: "#6f859e",
    copyKey: "cat_snow",
  },
  {
    id: "cat_inkwell",
    glbPath: "./models/cat_inkwell.glb",
    category: "character",
    targetHeightMeters: 0.95,
    locomotion: "QuadrupedCat",
    defaultAccentHex: "#364152",
    copyKey: "cat_inkwell",
  },
  {
    id: "matcha_cat",
    glbPath: "./models/matcha_cat.glb",
    category: "character",
    targetHeightMeters: 0.68,
    locomotion: "QuadrupedCat",
    defaultAccentHex: "#5e8c5a",
    copyKey: "matcha_cat",
  },
  // Wildlife (6)
  {
    id: "wildlife_mallard",
    glbPath: "./models/wildlife_mallard.glb",
    category: "wildlife",
    targetHeightMeters: 0.48,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#2f6f58",
    copyKey: "wildlife_mallard",
  },
  {
    id: "wildlife_koi",
    glbPath: "./models/wildlife_koi.glb",
    category: "wildlife",
    targetHeightMeters: 0.38,
    locomotion: "FloatingProp",
    defaultAccentHex: "#cf5536",
    copyKey: "wildlife_koi",
  },
  {
    id: "wildlife_black_swan",
    glbPath: "./models/wildlife_black_swan.glb",
    category: "wildlife",
    targetHeightMeters: 0.62,
    locomotion: "FloatingProp",
    defaultAccentHex: "#282d38",
    copyKey: "wildlife_black_swan",
  },
  {
    id: "wildlife_white_goose",
    glbPath: "./models/wildlife_white_goose.glb",
    category: "wildlife",
    targetHeightMeters: 0.65,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#cfc4b2",
    copyKey: "wildlife_white_goose",
  },
  {
    id: "wildlife_squirrel",
    glbPath: "./models/wildlife_squirrel.glb",
    category: "wildlife",
    targetHeightMeters: 0.32,
    locomotion: "QuadrupedCat",
    defaultAccentHex: "#b56733",
    copyKey: "wildlife_squirrel",
  },
  {
    id: "wildlife_pigeon",
    glbPath: "./models/wildlife_pigeon.glb",
    category: "wildlife",
    targetHeightMeters: 0.28,
    locomotion: "BipedWaddle",
    defaultAccentHex: "#788896",
    copyKey: "wildlife_pigeon",
  },
  // 3D Props & Club Furniture (11)
  {
    id: "prop_mortarboard",
    glbPath: "./models/prop_mortarboard.glb",
    category: "prop",
    targetHeightMeters: 0.28,
    locomotion: "FloatingProp",
    defaultAccentHex: "#2d384c",
    copyKey: "prop_mortarboard",
  },
  {
    id: "prop_check_sign",
    glbPath: "./models/prop_check_sign.glb",
    category: "prop",
    targetHeightMeters: 0.95,
    locomotion: "FloatingProp",
    defaultAccentHex: "#3b5978",
    copyKey: "prop_check_sign",
  },
  {
    id: "prop_naiwa_martial",
    glbPath: "./models/prop_naiwa_martial.glb",
    category: "prop",
    targetHeightMeters: 1.1,
    locomotion: "FloatingProp",
    defaultAccentHex: "#b8432e",
    copyKey: "prop_naiwa_martial",
  },
  {
    id: "prop_naiwa_panic",
    glbPath: "./models/prop_naiwa_panic.glb",
    category: "prop",
    targetHeightMeters: 1.08,
    locomotion: "FloatingProp",
    defaultAccentHex: "#d67a2e",
    copyKey: "prop_naiwa_panic",
  },
  {
    id: "prop_naiwa_sword_seal",
    glbPath: "./models/prop_naiwa_sword_seal.glb",
    category: "prop",
    targetHeightMeters: 1.08,
    locomotion: "FloatingProp",
    defaultAccentHex: "#5a3e33",
    copyKey: "prop_naiwa_sword_seal",
  },
  {
    id: "prop_campus_bench",
    glbPath: "./models/prop_campus_bench.glb",
    category: "prop",
    targetHeightMeters: 0.92,
    locomotion: "FloatingProp",
    defaultAccentHex: "#7a5c44",
    copyKey: "prop_campus_bench",
  },
  {
    id: "prop_club_sofa",
    glbPath: "./models/prop_club_sofa.glb",
    category: "prop",
    targetHeightMeters: 0.86,
    locomotion: "FloatingProp",
    defaultAccentHex: "#c46d4e",
    copyKey: "prop_club_sofa",
  },
  {
    id: "prop_club_bookshelf",
    glbPath: "./models/prop_club_bookshelf.glb",
    category: "prop",
    targetHeightMeters: 1.55,
    locomotion: "FloatingProp",
    defaultAccentHex: "#8c6239",
    copyKey: "prop_club_bookshelf",
  },
  {
    id: "prop_retro_coffee_table",
    glbPath: "./models/prop_retro_coffee_table.glb",
    category: "prop",
    targetHeightMeters: 0.78,
    locomotion: "FloatingProp",
    defaultAccentHex: "#6b4c35",
    copyKey: "prop_retro_coffee_table",
  },
  {
    id: "prop_sakura_lantern",
    glbPath: "./models/prop_sakura_lantern.glb",
    category: "prop",
    targetHeightMeters: 1.65,
    locomotion: "FloatingProp",
    defaultAccentHex: "#d97c96",
    copyKey: "prop_sakura_lantern",
  },
  {
    id: "prop_potted_plant",
    glbPath: "./models/prop_potted_plant.glb",
    category: "prop",
    targetHeightMeters: 0.92,
    locomotion: "FloatingProp",
    defaultAccentHex: "#3d7a52",
    copyKey: "prop_potted_plant",
  },
];

export function findStudioModel(id: StudioModelCopyKey): StudioModelEntry {
  const found = STUDIO_MODELS.find((model) => model.id === id);
  if (found !== undefined) {
    return found;
  }
  const fallback = STUDIO_MODELS[0];
  if (fallback === undefined) {
    throw new Error("studio model catalog is empty");
  }
  return fallback;
}

export function modelsForCategory(
  filter: StudioCategoryFilter,
): readonly StudioModelEntry[] {
  if (filter === "all") {
    return STUDIO_MODELS;
  }
  return STUDIO_MODELS.filter((model) => model.category === filter);
}

export type DiyKind = "avatar" | "prop" | "accessory";

export type DiyAccessorySlot = "None" | "Head" | "Neck" | "Back" | "Hand";

export const DIY_TRIANGLE_BUDGETS: Readonly<Record<DiyKind, number>> = {
  avatar: 60_000,
  prop: 30_000,
  accessory: 20_000,
};

export type TriangleBudgetCheck = {
  readonly limit: number;
  readonly triangleCount: number;
  readonly withinBudget: boolean;
  readonly ratio: number;
};

export function checkTriangleBudget(
  kind: DiyKind,
  triangleCount: number,
): TriangleBudgetCheck {
  const limit = DIY_TRIANGLE_BUDGETS[kind];
  const safeCount = Math.max(0, Math.floor(triangleCount));
  return {
    limit,
    triangleCount: safeCount,
    withinBudget: safeCount <= limit,
    ratio: limit > 0 ? safeCount / limit : 0,
  };
}

export type SlugValidationError = "empty" | "too-short" | "too-long" | "invalid-chars";

export type SlugValidationResult =
  | { readonly valid: true; readonly normalized: string }
  | { readonly valid: false; readonly reason: SlugValidationError };

const SLUG_PATTERN = /^[a-z0-9][a-z0-9_-]{1,47}$/;

export function validateSlug(rawSlug: string): SlugValidationResult {
  const trimmed = rawSlug.trim();
  if (trimmed.length === 0) {
    return { valid: false, reason: "empty" };
  }
  if (trimmed.length < 2) {
    return { valid: false, reason: "too-short" };
  }
  if (trimmed.length > 48) {
    return { valid: false, reason: "too-long" };
  }
  if (!SLUG_PATTERN.test(trimmed)) {
    return { valid: false, reason: "invalid-chars" };
  }
  return { valid: true, normalized: trimmed };
}

export function isVrmFilename(filename: string): boolean {
  return /\.vrm$/i.test(filename.trim());
}

export function resolveDiyModelFileName(filename: string | null): DiyModelFileName {
  if (filename !== null && isVrmFilename(filename)) {
    return "model.vrm";
  }
  return "model.glb";
}

export function stripModelExtension(filename: string): string {
  return filename.replace(/\.(glb|vrm)$/i, "");
}

export function slugifyFilename(filename: string): string {
  const stem = stripModelExtension(filename).toLowerCase();
  const cleaned = stem
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[^a-z0-9]+/, "")
    .replace(/[-_]+$/, "")
    .slice(0, 48);
  return cleaned.length >= 2 ? cleaned : "custom-model";
}

export type DiyManifestInput = {
  readonly slug: string;
  readonly kind: DiyKind;
  readonly displayName: string;
  readonly subtitle: string;
  readonly glbFile: DiyModelFileName;
  readonly targetHeightMeters: number;
  readonly locomotion: StudioLocomotion;
  readonly slot: DiyAccessorySlot;
};

export type DiyManifestPayload = {
  readonly schemaVersion: 1;
  readonly slug: string;
  readonly kind: DiyKind;
  readonly displayName: string;
  readonly subtitle: string;
  readonly glbFile: DiyModelFileName;
  readonly targetHeightMeters: number;
  readonly locomotion: StudioLocomotion;
  readonly slot: DiyAccessorySlot;
  readonly yawDegrees: 0;
  readonly applyVinylMaterial: true;
};

export function buildDiyManifestPayload(input: DiyManifestInput): DiyManifestPayload {
  const slugCheck = validateSlug(input.slug);
  const safeSlug = slugCheck.valid ? slugCheck.normalized : "custom-model";
  const clampedHeight = Number.isFinite(input.targetHeightMeters)
    ? Math.min(10, Math.max(0.1, Math.round(input.targetHeightMeters * 100) / 100))
    : 1.0;
  const resolvedSlot: DiyAccessorySlot = input.kind === "accessory" ? input.slot : "None";
  return {
    schemaVersion: 1,
    slug: safeSlug,
    kind: input.kind,
    displayName: input.displayName.trim() || safeSlug,
    subtitle: input.subtitle.trim(),
    glbFile: input.glbFile,
    targetHeightMeters: clampedHeight,
    locomotion: input.locomotion,
    slot: resolvedSlot,
    yawDegrees: 0,
    applyVinylMaterial: true,
  };
}

export function buildDiyManifestJson(input: DiyManifestInput): string {
  const payload = buildDiyManifestPayload(input);
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export type NaiwaMemeId =
  | "side_glance"
  | "belly_laugh"
  | "martial_stance"
  | "head_clutch_shock"
  | "youth_head_tilt"
  | "sword_seal";

export type MemeThemeId = "foldbook" | "ink" | "crimson" | "matcha";

export type MemeStickerId = "paper_seal" | "campus_pass" | "vinyl_stamp" | "study_star";

export type NaiwaMemePreset = {
  readonly id: NaiwaMemeId;
  readonly sealCode: string;
  readonly defaultTheme: MemeThemeId;
  readonly defaultStickers: readonly MemeStickerId[];
};

export const NAIWA_MEME_PRESETS: readonly NaiwaMemePreset[] = [
  {
    id: "side_glance",
    sealCode: "NW-01",
    defaultTheme: "foldbook",
    defaultStickers: ["paper_seal", "vinyl_stamp"],
  },
  {
    id: "belly_laugh",
    sealCode: "NW-02",
    defaultTheme: "crimson",
    defaultStickers: ["campus_pass", "vinyl_stamp"],
  },
  {
    id: "martial_stance",
    sealCode: "NW-03",
    defaultTheme: "ink",
    defaultStickers: ["paper_seal", "campus_pass"],
  },
  {
    id: "head_clutch_shock",
    sealCode: "NW-04",
    defaultTheme: "crimson",
    defaultStickers: ["vinyl_stamp", "campus_pass"],
  },
  {
    id: "youth_head_tilt",
    sealCode: "NW-05",
    defaultTheme: "matcha",
    defaultStickers: ["study_star", "paper_seal"],
  },
  {
    id: "sword_seal",
    sealCode: "NW-06",
    defaultTheme: "ink",
    defaultStickers: ["vinyl_stamp", "study_star"],
  },
];

export const MEME_STICKER_IDS: readonly MemeStickerId[] = [
  "paper_seal",
  "campus_pass",
  "vinyl_stamp",
  "study_star",
];

export const MEME_THEME_IDS: readonly MemeThemeId[] = [
  "foldbook",
  "ink",
  "crimson",
  "matcha",
];

export function findNaiwaMemePreset(id: NaiwaMemeId): NaiwaMemePreset {
  const found = NAIWA_MEME_PRESETS.find((preset) => preset.id === id);
  if (found !== undefined) {
    return found;
  }
  const fallback = NAIWA_MEME_PRESETS[0];
  if (fallback === undefined) {
    throw new Error("meme preset catalog is empty");
  }
  return fallback;
}

export type MemeThemePalette = {
  readonly surface: string;
  readonly inset: string;
  readonly border: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly accent: string;
  readonly accentInk: string;
  readonly chipBg: string;
};

export const MEME_THEME_PALETTES: Readonly<Record<MemeThemeId, MemeThemePalette>> = {
  foldbook: {
    surface: "#fbf7ed",
    inset: "#f2ead8",
    border: "#d5c7ad",
    ink: "#23304a",
    inkSoft: "#4e5b73",
    accent: "#b93d2b",
    accentInk: "#fdfaf3",
    chipBg: "#efe5cf",
  },
  ink: {
    surface: "#1f2738",
    inset: "#171e2c",
    border: "#3b4761",
    ink: "#f3ecdc",
    inkSoft: "#c4bdad",
    accent: "#e09f4e",
    accentInk: "#171e2c",
    chipBg: "#2a354b",
  },
  crimson: {
    surface: "#f8ede7",
    inset: "#f0ddd4",
    border: "#cf9f91",
    ink: "#3a1e1d",
    inkSoft: "#6b433e",
    accent: "#b23225",
    accentInk: "#fff9f4",
    chipBg: "#ebd2c7",
  },
  matcha: {
    surface: "#f3f6ec",
    inset: "#e5ecda",
    border: "#b8c7a7",
    ink: "#243528",
    inkSoft: "#4d6151",
    accent: "#2d6c53",
    accentInk: "#f7faf2",
    chipBg: "#dde7cf",
  },
};

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const POSE_SVG_INNER: Readonly<Record<NaiwaMemeId, string>> = {
  side_glance:
    '<ellipse cx="80" cy="146" rx="42" ry="7" fill="rgba(43,33,24,0.13)"/>' +
    '<ellipse cx="62" cy="140" rx="13" ry="7" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<ellipse cx="98" cy="140" rx="13" ry="7" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<path d="M80 22 C104 22 114 42 116 66 C118 84 125 98 123 116 C121 133 104 140 80 140 C56 140 39 133 37 116 C35 98 42 84 44 66 C46 42 56 22 80 22 Z" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.8"/>' +
    '<ellipse cx="68" cy="34" rx="12" ry="5" transform="rotate(-14 68 34)" fill="#FBE08A" opacity="0.65"/>' +
    '<ellipse cx="80" cy="109" rx="28" ry="23" fill="#F3E1C6" stroke="#D9C09E" stroke-width="1.6"/>' +
    '<path d="M41 82 C31 92 31 108 38 115 C43 119 49 114 47 105" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linecap="round"/>' +
    '<circle cx="38" cy="112" r="5.5" fill="#332722"/>' +
    '<ellipse cx="64" cy="57" rx="11.5" ry="10.5" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="96" cy="57" rx="11.5" ry="10.5" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="64" cy="57" rx="7.6" ry="6.8" fill="#FFFFFF"/>' +
    '<ellipse cx="96" cy="57" rx="7.6" ry="6.8" fill="#FFFFFF"/>' +
    '<circle cx="68" cy="57" r="3.6" fill="#1E1916"/>' +
    '<circle cx="100" cy="57" r="3.6" fill="#1E1916"/>' +
    '<circle cx="69.2" cy="55.6" r="1.2" fill="#FFFFFF"/>' +
    '<circle cx="101.2" cy="55.6" r="1.2" fill="#FFFFFF"/>' +
    '<path d="M53 48 Q64 45 74 49 M86 49 Q96 45 107 48" fill="none" stroke="#2B2118" stroke-width="2.4" stroke-linecap="round"/>' +
    '<ellipse cx="50" cy="68" rx="5" ry="3.2" fill="#EB8F78" opacity="0.6"/>' +
    '<ellipse cx="110" cy="68" rx="5" ry="3.2" fill="#EB8F78" opacity="0.6"/>' +
    '<path d="M74 73 Q83 76 90 71" fill="none" stroke="#2B2118" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M119 84 C126 96 114 113 95 113 C88 113 85 107 91 103 C98 99 109 96 114 87" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<ellipse cx="92" cy="108" rx="6.5" ry="5.2" fill="#332722"/>' +
    '<path d="M78 103 Q74 109 78 115" fill="none" stroke="#C7AB84" stroke-width="2" stroke-linecap="round"/>',
  belly_laugh:
    '<ellipse cx="80" cy="146" rx="45" ry="7" fill="rgba(43,33,24,0.13)"/>' +
    '<ellipse cx="59" cy="140" rx="13" ry="7" transform="rotate(-10 59 140)" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<ellipse cx="101" cy="140" rx="13" ry="7" transform="rotate(10 101 140)" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<path d="M80 24 C103 24 114 41 117 65 C120 84 128 99 125 117 C122 134 104 140 80 140 C56 140 38 134 35 117 C32 99 40 84 43 65 C46 41 57 24 80 24 Z" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.8"/>' +
    '<ellipse cx="80" cy="109" rx="30" ry="24" fill="#F3E1C6" stroke="#D9C09E" stroke-width="1.6"/>' +
    '<ellipse cx="63" cy="52" rx="11" ry="8.5" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="97" cy="52" rx="11" ry="8.5" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<path d="M56 54 Q63 46 70 54 M90 54 Q97 46 104 54" fill="none" stroke="#1E1916" stroke-width="3" stroke-linecap="round"/>' +
    '<ellipse cx="49" cy="63" rx="6" ry="3.8" fill="#EB846B" opacity="0.78"/>' +
    '<ellipse cx="111" cy="63" rx="6" ry="3.8" fill="#EB846B" opacity="0.78"/>' +
    '<path d="M62 64 Q80 60 98 64 Q96 84 80 84 Q64 84 62 64 Z" fill="#A62F24" stroke="#2B2118" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M70 79 Q80 72 90 79 Q85 84 80 84 Q75 84 70 79 Z" fill="#F08A7A"/>' +
    '<path d="M39 84 C32 98 46 116 64 114 C70 113 70 106 64 103 C55 100 47 94 44 85" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M121 84 C128 98 114 116 96 114 C90 113 90 106 96 103 C105 100 113 94 116 85" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<ellipse cx="65" cy="109" rx="6.2" ry="5" fill="#332722"/>' +
    '<ellipse cx="95" cy="109" rx="6.2" ry="5" fill="#332722"/>' +
    '<path d="M27 42 L36 47 M31 29 L39 36 M133 42 L124 47 M129 29 L121 36" stroke="#C94B34" stroke-width="2.6" stroke-linecap="round"/>',
  martial_stance:
    '<ellipse cx="80" cy="146" rx="50" ry="7" fill="rgba(43,33,24,0.15)"/>' +
    '<ellipse cx="52" cy="139" rx="14" ry="7.5" transform="rotate(-12 52 139)" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<ellipse cx="108" cy="139" rx="14" ry="7.5" transform="rotate(12 108 139)" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<path d="M80 25 C103 25 113 42 115 65 C117 83 124 98 121 116 C118 132 102 138 80 138 C58 138 42 132 39 116 C36 98 43 83 45 65 C47 42 57 25 80 25 Z" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.8"/>' +
    '<ellipse cx="80" cy="108" rx="26" ry="21" fill="#F3E1C6" stroke="#D9C09E" stroke-width="1.6"/>' +
    '<ellipse cx="64" cy="58" rx="11" ry="10" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="96" cy="58" rx="11" ry="10" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="64" cy="58" rx="7.2" ry="6.5" fill="#FFFFFF"/>' +
    '<ellipse cx="96" cy="58" rx="7.2" ry="6.5" fill="#FFFFFF"/>' +
    '<circle cx="65" cy="58" r="3.6" fill="#1E1916"/>' +
    '<circle cx="95" cy="58" r="3.6" fill="#1E1916"/>' +
    '<path d="M52 46 L74 52 M108 46 L86 52" stroke="#2B2118" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M73 74 Q80 71 87 74" fill="none" stroke="#2B2118" stroke-width="2.8" stroke-linecap="round"/>' +
    '<path d="M43 84 C27 78 24 62 30 50 C34 44 41 47 39 56 C37 64 39 72 45 76" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<circle cx="33" cy="48" r="8.5" fill="#332722" stroke="#2B2118" stroke-width="2.4"/>' +
    '<path d="M116 84 C128 92 132 104 124 113 C118 119 109 114 113 106 C116 100 116 94 112 90" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M117 108 L134 103 L137 111 L120 119 Z" fill="#332722" stroke="#2B2118" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M18 44 Q22 32 34 32 M138 98 Q146 108 138 120" fill="none" stroke="#C94B34" stroke-width="2.5" stroke-linecap="round"/>',
  head_clutch_shock:
    '<ellipse cx="80" cy="146" rx="43" ry="7" fill="rgba(43,33,24,0.14)"/>' +
    '<ellipse cx="61" cy="140" rx="12.5" ry="7" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<ellipse cx="99" cy="140" rx="12.5" ry="7" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<path d="M80 24 C104 24 114 43 116 67 C118 85 124 99 122 117 C120 133 103 140 80 140 C57 140 40 133 38 117 C36 99 42 85 44 67 C46 43 56 24 80 24 Z" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.8"/>' +
    '<ellipse cx="80" cy="111" rx="27" ry="21" fill="#F3E1C6" stroke="#D9C09E" stroke-width="1.6"/>' +
    '<path d="M45 50 C45 27 61 17 81 17 C101 17 115 28 115 50 C108 40 93 34 65 36 L62 27 L58 37 C51 40 47 45 45 50 Z" fill="#1E1A19" stroke="#151211" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M70 25 Q88 22 103 31" fill="none" stroke="#453D3A" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M42 84 C24 74 24 48 42 36 C47 33 51 39 47 45 C37 54 37 68 45 76" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M118 84 C136 74 136 48 118 36 C113 33 109 39 113 45 C123 54 123 68 115 76" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<ellipse cx="45" cy="38" rx="8.5" ry="6.2" transform="rotate(-28 45 38)" fill="#2E241F" stroke="#1E1916" stroke-width="2"/>' +
    '<ellipse cx="115" cy="38" rx="8.5" ry="6.2" transform="rotate(28 115 38)" fill="#2E241F" stroke="#1E1916" stroke-width="2"/>' +
    '<ellipse cx="64" cy="58" rx="12" ry="12.5" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="96" cy="58" rx="12" ry="12.5" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="64" cy="58" rx="8.4" ry="9" fill="#FFFFFF"/>' +
    '<ellipse cx="96" cy="58" rx="8.4" ry="9" fill="#FFFFFF"/>' +
    '<circle cx="64" cy="58" r="2.5" fill="#1E1916"/>' +
    '<circle cx="96" cy="58" r="2.5" fill="#1E1916"/>' +
    '<ellipse cx="80" cy="79" rx="10.5" ry="13" fill="#9E2B22" stroke="#2B2118" stroke-width="2.6"/>' +
    '<ellipse cx="80" cy="86" rx="6.5" ry="4.2" fill="#EB8273"/>' +
    '<path d="M18 28 L28 34 M23 18 L31 27 M142 28 L132 34 M137 18 L129 27" stroke="#C94B34" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M108 69 C111 74 111 78 108 79 C105 78 105 74 108 69 Z" fill="#7CC2E8" stroke="#2B2118" stroke-width="1.5"/>',
  youth_head_tilt:
    '<ellipse cx="80" cy="145" rx="38" ry="6.5" fill="rgba(43,33,24,0.13)"/>' +
    '<ellipse cx="64" cy="139" rx="11" ry="6.2" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.5"/>' +
    '<ellipse cx="96" cy="139" rx="11" ry="6.2" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.5"/>' +
    '<path d="M50 84 C42 97 41 117 45 128 C49 137 63 140 80 140 C97 140 111 137 115 128 C119 117 118 97 110 84 Z" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.7" stroke-linejoin="round"/>' +
    '<ellipse cx="80" cy="114" rx="24" ry="19" fill="#F3E1C6" stroke="#D9C09E" stroke-width="1.6"/>' +
    '<path d="M47 92 C35 98 33 110 39 115 C44 118 49 112 48 104" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.5"/>' +
    '<path d="M113 90 C124 94 127 106 121 112 C116 116 111 110 112 102" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.5"/>' +
    '<circle cx="39" cy="112" r="4.8" fill="#332722"/>' +
    '<circle cx="121" cy="109" r="4.8" fill="#332722"/>' +
    '<g transform="rotate(13 80 60)">' +
    '<ellipse cx="80" cy="58" rx="36" ry="33" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.8"/>' +
    '<ellipse cx="68" cy="34" rx="11" ry="4.5" transform="rotate(-12 68 34)" fill="#FBE08A" opacity="0.7"/>' +
    '<circle cx="63" cy="59" r="11.5" fill="#78A56A" stroke="#2B2118" stroke-width="2"/>' +
    '<circle cx="97" cy="59" r="11.5" fill="#78A56A" stroke="#2B2118" stroke-width="2"/>' +
    '<circle cx="63" cy="59" r="8.8" fill="#1E1916"/>' +
    '<circle cx="97" cy="59" r="8.8" fill="#1E1916"/>' +
    '<circle cx="60" cy="55.5" r="3" fill="#FFFFFF"/>' +
    '<circle cx="94" cy="55.5" r="3" fill="#FFFFFF"/>' +
    '<circle cx="66" cy="62.5" r="1.4" fill="#FFFFFF"/>' +
    '<circle cx="100" cy="62.5" r="1.4" fill="#FFFFFF"/>' +
    '<ellipse cx="48" cy="68" rx="5.5" ry="3.4" fill="#F0927D" opacity="0.75"/>' +
    '<ellipse cx="112" cy="68" rx="5.5" ry="3.4" fill="#F0927D" opacity="0.75"/>' +
    '<path d="M75 71 Q80 76 85 71" fill="none" stroke="#2B2118" stroke-width="2.5" stroke-linecap="round"/>' +
    '</g>' +
    '<path d="M126 28 Q133 22 135 30 Q136 35 130 39 M129 45 L129.5 46" fill="none" stroke="#78A56A" stroke-width="2.8" stroke-linecap="round"/>',
  sword_seal:
    '<ellipse cx="80" cy="146" rx="43" ry="7" fill="rgba(43,33,24,0.14)"/>' +
    '<ellipse cx="63" cy="140" rx="12.5" ry="7" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<ellipse cx="97" cy="140" rx="12.5" ry="7" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6"/>' +
    '<path d="M80 24 C104 24 114 43 116 67 C118 85 124 99 122 117 C120 133 103 140 80 140 C57 140 40 133 38 117 C36 99 42 85 44 67 C46 43 56 24 80 24 Z" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.8"/>' +
    '<ellipse cx="80" cy="110" rx="27" ry="22" fill="#F3E1C6" stroke="#D9C09E" stroke-width="1.6"/>' +
    '<path d="M44 50 C43 26 60 15 82 15 C104 15 117 27 116 50 C109 39 94 33 64 35 L61 25 L57 36 C50 39 46 44 44 50 Z" fill="#3B261D" stroke="#221611" stroke-width="2.3" stroke-linejoin="round"/>' +
    '<path d="M67 23 Q88 19 106 29 M71 30 Q90 27 108 36" fill="none" stroke="#634335" stroke-width="2.1" stroke-linecap="round"/>' +
    '<ellipse cx="64" cy="57" rx="11" ry="9.8" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="96" cy="57" rx="11" ry="9.8" fill="#78A56A" stroke="#2B2118" stroke-width="2.2"/>' +
    '<ellipse cx="64" cy="57" rx="7.3" ry="6.2" fill="#FFFFFF"/>' +
    '<ellipse cx="96" cy="57" rx="7.3" ry="6.2" fill="#FFFFFF"/>' +
    '<circle cx="64" cy="57" r="3.4" fill="#1E1916"/>' +
    '<circle cx="96" cy="57" r="3.4" fill="#1E1916"/>' +
    '<path d="M53 45 L74 48 M107 45 L86 48" stroke="#2B2118" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M73 73 Q80 76 87 73" fill="none" stroke="#2B2118" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M44 88 C32 88 28 80 34 72 C38 67 46 70 46 78" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<circle cx="38" cy="76" r="6.8" fill="#332722" stroke="#2B2118" stroke-width="2"/>' +
    '<rect x="33.5" y="54" width="4.2" height="18" rx="2.1" fill="#332722" stroke="#2B2118" stroke-width="1.6"/>' +
    '<rect x="38.8" y="54" width="4.2" height="18" rx="2.1" fill="#332722" stroke="#2B2118" stroke-width="1.6"/>' +
    '<path d="M116 88 C128 90 131 99 125 107 C121 112 114 108 114 100" fill="#F6BE3B" stroke="#2B2118" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<circle cx="122" cy="103" r="6.8" fill="#332722" stroke="#2B2118" stroke-width="2"/>' +
    '<rect x="117.5" y="107" width="4.2" height="18" rx="2.1" fill="#332722" stroke="#2B2118" stroke-width="1.6"/>' +
    '<rect x="122.8" y="107" width="4.2" height="18" rx="2.1" fill="#332722" stroke="#2B2118" stroke-width="1.6"/>' +
    '<path d="M24 62 Q22 50 32 45 M136 116 Q138 128 128 133" fill="none" stroke="#D99B26" stroke-width="2.3" stroke-linecap="round"/>',
};

export function poseSvgMarkup(pose: NaiwaMemeId): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="128" height="128" role="img" aria-hidden="true">${POSE_SVG_INNER[pose]}</svg>`;
}

export type MemeCardSnippetInput = {
  readonly pose: NaiwaMemeId;
  readonly sealCode: string;
  readonly badge: string;
  readonly caption: string;
  readonly subtitle: string;
  readonly theme: MemeThemeId;
  readonly stickerLabels: readonly string[];
};

export function buildMemeCardHtmlSnippet(input: MemeCardSnippetInput): string {
  const palette = MEME_THEME_PALETTES[input.theme];
  const safeBadge = escapeHtml(input.badge);
  const safeSeal = escapeHtml(input.sealCode);
  const safeCaption = escapeHtml(input.caption);
  const safeSubtitle = escapeHtml(input.subtitle);
  const stickerHtml = input.stickerLabels
    .map(
      (label) =>
        `<span style="display:inline-block;padding:4px 10px;border:1px solid ${palette.border};background:${palette.chipBg};color:${palette.ink};font-size:12px;letter-spacing:0.04em;">${escapeHtml(label)}</span>`,
    )
    .join("");
  const stickersBlock =
    stickerHtml.length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:14px;">${stickerHtml}</div>`
      : "";

  return [
    `<div style="max-width:380px;padding:20px;background:${palette.surface};color:${palette.ink};border:1px solid ${palette.border};border-left:5px solid ${palette.accent};font-family:'PingFang SC','Noto Sans SC',sans-serif;box-sizing:border-box;">`,
    `  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px;font-size:12px;letter-spacing:0.08em;">`,
    `    <span style="padding:2px 8px;background:${palette.accent};color:${palette.accentInk};font-weight:600;">${safeBadge}</span>`,
    `    <span style="color:${palette.inkSoft};font-variant-numeric:tabular-nums;">${safeSeal}</span>`,
    `  </div>`,
    `  <div style="display:flex;justify-content:center;padding:12px;background:${palette.inset};border:1px solid ${palette.border};">`,
    `    ${poseSvgMarkup(input.pose)}`,
    `  </div>`,
    `  <div style="margin-top:16px;font-family:'Songti SC','Noto Serif SC',serif;font-size:22px;line-height:1.25;font-weight:700;">${safeCaption}</div>`,
    `  <div style="margin-top:6px;font-size:14px;line-height:1.5;color:${palette.inkSoft};">${safeSubtitle}</div>`,
    stickersBlock ? `  ${stickersBlock}` : "",
    `</div>`,
  ]
    .filter((line) => line.length > 0)
    .join("\n");
}
