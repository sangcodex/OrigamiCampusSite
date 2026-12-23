export type SiteConfig = {
  readonly contactEmail: string;
  readonly releasesTimeoutMs: number;
  readonly webgameUrl: string;
};

function requiredString(env: ImportMetaEnv, name: string): string {
  const raw: unknown = env[name];
  if (typeof raw !== "string" || raw.trim() === "") {
    throw new Error(`${name} is required`);
  }
  return raw.trim();
}

function readWebgameUrl(env: ImportMetaEnv): string {
  const webgameUrl = requiredString(env, "VITE_WEBGAME_URL");
  if (webgameUrl.startsWith("/")) {
    if (webgameUrl.length < 2 || !webgameUrl.endsWith("/")) {
      throw new Error("VITE_WEBGAME_URL path must be a directory ending with /");
    }
    return webgameUrl;
  }
  if (webgameUrl.startsWith("http://") || webgameUrl.startsWith("https://")) {
    return webgameUrl;
  }
  throw new Error("VITE_WEBGAME_URL must be a path or an http(s) URL");
}

export function readSiteConfig(env: ImportMetaEnv): SiteConfig {
  const contactEmail = requiredString(env, "VITE_CONTACT_EMAIL");
  if (!contactEmail.includes("@")) {
    throw new Error("VITE_CONTACT_EMAIL must be an email address");
  }
  const timeoutRaw = requiredString(env, "VITE_RELEASES_TIMEOUT_MS");
  const releasesTimeoutMs = Number(timeoutRaw);
  if (!Number.isInteger(releasesTimeoutMs) || releasesTimeoutMs < 1) {
    throw new Error("VITE_RELEASES_TIMEOUT_MS must be a positive integer");
  }
  const webgameUrl = readWebgameUrl(env);
  return { contactEmail, releasesTimeoutMs, webgameUrl };
}
