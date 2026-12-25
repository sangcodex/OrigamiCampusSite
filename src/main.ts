import { readSiteConfig } from "./config";
import { copyFor, type Locale } from "./copy";
import { renderContact } from "./contact-page";
import { renderDownload, type DownloadView } from "./download-page";
import { renderHistory } from "./history-page";
import { renderHome } from "./home-page";
import { renderJoin } from "./join-page";
import { renderOnline } from "./online-page";
import { documentTitleFor, isPageId, type PageId } from "./pages";
import { renderPlay } from "./play-page";
import { loadReleases } from "./releases";
import { renderFailure, renderShell } from "./shell";
import type { StudioUiState } from "./studio-page";
import { applyTheme, readTheme, type Theme } from "./theme";
import "./site.css";

const LOCALE_KEY = "origami-campus-locale";

type StudioModule = typeof import("./studio-page");

function readLocale(): Locale {
  const stored = window.localStorage.getItem(LOCALE_KEY);
  return stored === "en" ? "en" : "zh";
}

function readPage(): PageId {
  const page = document.body.dataset["page"];
  if (!isPageId(page)) {
    throw new Error("page id is missing");
  }
  return page;
}

async function mount(): Promise<void> {
  const root = document.querySelector("#app");
  if (!(root instanceof HTMLElement)) {
    throw new Error("missing #app");
  }

  let config;
  try {
    config = readSiteConfig(import.meta.env);
  } catch (error) {
    const copy = copyFor("zh");
    renderFailure(root, copy.configError);
    if (error instanceof Error) {
      console.error(error.message);
    }
    return;
  }

  const page = readPage();
  const firstCampus = copyFor("zh").campuses[0];
  if (firstCampus === undefined) {
    throw new Error("campus copy is empty");
  }
  const firstHistoryChapter = copyFor("zh").history.chapters[0];
  if (firstHistoryChapter === undefined) {
    throw new Error("history copy is empty");
  }

  const initialTheme = readTheme();
  let studioModule: StudioModule | null = null;
  let studioState: StudioUiState | null = null;

  if (page === "studio") {
    studioModule = await import("./studio-page");
    studioState = studioModule.createInitialStudioState(initialTheme);
  }

  const state: {
    locale: Locale;
    theme: Theme;
    campusId: string;
    historyChapterId: string;
    download: DownloadView;
  } = {
    locale: readLocale(),
    theme: initialTheme,
    campusId: firstCampus.id,
    historyChapterId: firstHistoryChapter.id,
    download: { status: "loading" },
  };

  let activeCleanup: (() => void) | null = null;

  const cleanupActivePage = (): void => {
    if (activeCleanup !== null) {
      activeCleanup();
      activeCleanup = null;
    }
  };

  window.addEventListener("pagehide", cleanupActivePage);

  applyTheme(state.theme);

  const draw = (): void => {
    cleanupActivePage();
    const copy = copyFor(state.locale);
    document.title = documentTitleFor(page, copy);
    const campusExists = copy.campuses.some((campus) => campus.id === state.campusId);
    if (!campusExists) {
      const fallback = copy.campuses[0];
      if (fallback === undefined) {
        throw new Error("campus copy is empty");
      }
      state.campusId = fallback.id;
    }
    const chapterExists = copy.history.chapters.some(
      (chapter) => chapter.id === state.historyChapterId,
    );
    if (!chapterExists) {
      const fallbackChapter = copy.history.chapters[0];
      if (fallbackChapter === undefined) {
        throw new Error("history copy is empty");
      }
      state.historyChapterId = fallbackChapter.id;
    }
    const main = renderShell(
      root,
      copy,
      { locale: state.locale, theme: state.theme, page },
      (locale) => {
        state.locale = locale;
        window.localStorage.setItem(LOCALE_KEY, locale);
        draw();
      },
      (theme) => {
        state.theme = theme;
        applyTheme(theme);
        draw();
      },
    );
    switch (page) {
      case "home":
        renderHome(main, copy, config);
        break;
      case "play":
        renderPlay(main, copy, state.campusId, (campusId) => {
          state.campusId = campusId;
          draw();
        });
        break;
      case "online":
        renderOnline(main, copy, config);
        break;
      case "studio":
        if (studioModule !== null && studioState !== null) {
          activeCleanup = studioModule.renderStudio(main, copy, studioState);
        }
        break;
      case "history":
        renderHistory(main, copy, state.historyChapterId, (chapterId) => {
          state.historyChapterId = chapterId;
          draw();
        });
        break;
      case "download":
        renderDownload(main, copy, state.download, () => {
          void refreshReleases();
        });
        break;
      case "join":
        renderJoin(main, copy, config);
        break;
      case "contact":
        renderContact(main, copy, config);
        break;
    }
  };

  const refreshReleases = async (): Promise<void> => {
    state.download = { status: "loading" };
    draw();
    try {
      const releases = await loadReleases(AbortSignal.timeout(config.releasesTimeoutMs));
      state.download = { status: "ready", releases };
    } catch (error) {
      state.download = { status: "error" };
      if (error instanceof Error) {
        console.error(error.message);
      }
    }
    draw();
  };

  draw();
  if (page === "download") {
    void refreshReleases();
  }
}

void mount();
