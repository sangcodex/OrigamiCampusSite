export type Release = {
  readonly id: string;
  readonly version: string;
  readonly platform: string;
  readonly href: string;
  readonly note: string;
};

const RELEASES_PATH = "./releases.json";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`release field ${key} is missing`);
  }
  return value;
}

function readHref(record: Record<string, unknown>, index: number): string {
  const href = readString(record, "href");
  if (href.startsWith("https://")) {
    return href;
  }
  if (href.startsWith("./downloads/")) {
    return href;
  }
  if (href.startsWith("/downloads/")) {
    return `.${href}`;
  }
  if (href.startsWith("downloads/")) {
    return `./${href}`;
  }
  throw new Error(`releases[${index}] href is invalid`);
}

function parseRelease(value: unknown, index: number): Release {
  if (!isRecord(value)) {
    throw new Error(`releases[${index}] is invalid`);
  }
  const href = readHref(value, index);
  return {
    id: readString(value, "id"),
    version: readString(value, "version"),
    platform: readString(value, "platform"),
    href,
    note: readString(value, "note"),
  };
}

export function parseReleaseCatalog(value: unknown): readonly Release[] {
  if (!isRecord(value) || !Array.isArray(value["releases"])) {
    throw new Error("release catalog is invalid");
  }
  return value["releases"].map((item, index) => parseRelease(item, index));
}

export async function loadReleases(signal: AbortSignal): Promise<readonly Release[]> {
  const response = await fetch(RELEASES_PATH, { signal });
  if (!response.ok) {
    throw new Error(`release catalog failed with HTTP ${response.status}`);
  }
  const payload: unknown = await response.json();
  return parseReleaseCatalog(payload);
}
