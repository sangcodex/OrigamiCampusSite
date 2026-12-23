# Origami Campus official site

This folder is its own GitHub repository: `OrigamiCampusSite`. The game source lives in a separate repository. Online site: <https://sangcodex.github.io/OrigamiCampusSite/>.

Multi-page site for Origami Campus. Chinese is the default. English, and the light, dark, and night appearances, are clickable.

## Pages

- `/` home
- `/play.html` play and campuses
- `/online.html` play online: embeds the web build
- `/download.html` downloads
- `/join.html` build a new school together
- `/contact.html` feedback and contact, by email

## Add a build

1. Put the package in `public/downloads/`
2. Add an entry to `releases` in `public/releases.json` with `id`, `version`, `platform`, `href`, and `note`
3. Set `href` to `./downloads/filename` (a relative path, or an `https://` URL)

When the list is empty, the download page says builds will be uploaded later.

## Online play

`/online.html` embeds the Unity WebGL build at `VITE_WEBGAME_URL`. It is either an `http(s)` URL or a same-origin directory ending with `/`, such as `/webgame/`.

When it is a path, the dev and preview servers forward that path to `WEBGAME_PROXY_TARGET`. Serve the web build locally first, for example:

```sh
python3 -m http.server 4176 --bind 127.0.0.1 --directory ../open-university-game/web
```

## Run

```sh
cp .env.example .env
```

Set `VITE_CONTACT_EMAIL`, `VITE_RELEASES_TIMEOUT_MS`, `VITE_WEBGAME_URL`, `WEBGAME_PROXY_TARGET`, `DEV_HOST`, and `DEV_PORT` in `.env`. Then:

```sh
npm install
npm run dev
```

Open the address printed in the terminal.

```sh
npm run build
npm run preview
```

`npm run build` typechecks, then writes the static site to `dist/`.

## Publish

The site is published with GitHub Pages from the `web` branch. The production build reads `.env.production`, which points the online page at the game's GitHub Pages build, <https://sangcodex.github.io/OpenUniGames/>. Page links and asset paths are relative, so the site works at the domain root or in a subdirectory.

## License

PolyForm Noncommercial 1.0.0, plus a Claude Restriction. See [LICENSE](LICENSE).

Chinese notes: [README.zh.md](README.zh.md)
