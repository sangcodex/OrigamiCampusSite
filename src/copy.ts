import copyEn from "./copy-en.json";
import copyZh from "./copy-zh.json";

export type Locale = "zh" | "en";

export type NamedCopy = {
  readonly name: string;
  readonly body: string;
};

export type CampusCopy = {
  readonly id: string;
  readonly name: string;
  readonly body: string;
};

export type SiteCopy = {
  readonly lang: string;
  readonly title: string;
  readonly skip: string;
  readonly navHome: string;
  readonly navPlay: string;
  readonly navOnline: string;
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
  readonly heroNote: string;
  readonly homePlay: string;
  readonly homeJoin: string;
  readonly homeContact: string;
  readonly shotDayAlt: string;
  readonly shotDayCaption: string;
  readonly shotNightAlt: string;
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
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`copy field ${key} is missing`);
  }
  return value;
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
    return {
      id: readString(item, "id"),
      name: readString(item, "name"),
      body: readString(item, "body"),
    };
  });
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
    heroNote: readString(value, "heroNote"),
    homePlay: readString(value, "homePlay"),
    homeJoin: readString(value, "homeJoin"),
    homeContact: readString(value, "homeContact"),
    shotDayAlt: readString(value, "shotDayAlt"),
    shotDayCaption: readString(value, "shotDayCaption"),
    shotNightAlt: readString(value, "shotNightAlt"),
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
  };
}

export function copyFor(locale: Locale): SiteCopy {
  return locale === "zh" ? parseCopy(copyZh) : parseCopy(copyEn);
}
