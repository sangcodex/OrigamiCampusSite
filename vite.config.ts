import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";

function requiredPort(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === "") {
    throw new Error("DEV_PORT is required");
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DEV_PORT must be an integer from 1 to 65535");
  }
  return port;
}

function requiredHost(raw: string | undefined): string {
  if (raw === undefined || raw.trim() === "") {
    throw new Error("DEV_HOST is required");
  }
  return raw.trim();
}

function requiredWebgameUrl(raw: string | undefined): string {
  if (raw === undefined || raw.trim() === "") {
    throw new Error("VITE_WEBGAME_URL is required");
  }
  const url = raw.trim();
  if (url.startsWith("/")) {
    if (url.length < 2 || !url.endsWith("/")) {
      throw new Error("VITE_WEBGAME_URL path must be a directory ending with /");
    }
    return url;
  }
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  throw new Error("VITE_WEBGAME_URL must be a path or an http(s) URL");
}

type ProxyEntry = {
  readonly target: string;
  readonly changeOrigin: boolean;
  readonly rewrite: (path: string) => string;
};

function webgameProxy(
  webgameUrl: string,
  rawTarget: string | undefined,
): Record<string, ProxyEntry> | undefined {
  if (!webgameUrl.startsWith("/")) {
    return undefined;
  }
  if (rawTarget === undefined || rawTarget.trim() === "") {
    throw new Error("WEBGAME_PROXY_TARGET is required when VITE_WEBGAME_URL is a path");
  }
  const target = rawTarget.trim();
  if (!target.startsWith("http://") && !target.startsWith("https://")) {
    throw new Error("WEBGAME_PROXY_TARGET must be an http(s) URL");
  }
  const prefix = webgameUrl.slice(0, -1);
  const entry: ProxyEntry = {
    target,
    changeOrigin: true,
    rewrite: (path) => path.slice(prefix.length) || "/",
  };
  return { [prefix]: entry };
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const webgameUrl = requiredWebgameUrl(env["VITE_WEBGAME_URL"]);
  const serving = command === "serve";
  const port = serving ? requiredPort(env["DEV_PORT"]) : 0;
  const host = serving ? requiredHost(env["DEV_HOST"]) : "127.0.0.1";
  const proxy = serving ? webgameProxy(webgameUrl, env["WEBGAME_PROXY_TARGET"]) : undefined;
  const forwarding = proxy === undefined ? {} : { proxy };
  return {
    appType: "mpa",
    base: "./",
    server: {
      host,
      port,
      strictPort: true,
      ...forwarding,
    },
    preview: {
      host,
      port,
      strictPort: true,
      ...forwarding,
    },
    build: {
      rollupOptions: {
        input: {
          main: resolve(process.cwd(), "index.html"),
          play: resolve(process.cwd(), "play.html"),
          online: resolve(process.cwd(), "online.html"),
          download: resolve(process.cwd(), "download.html"),
          join: resolve(process.cwd(), "join.html"),
          contact: resolve(process.cwd(), "contact.html"),
          studio: resolve(process.cwd(), "studio.html"),
          history: resolve(process.cwd(), "history.html"),
        },
        output: {
          manualChunks: (id) => {
            if (id.includes("node_modules/three/")) {
              return "three-vendor";
            }
            return undefined;
          },
        },
      },
    },
  };
});
