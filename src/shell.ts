import type { Locale, SiteCopy } from "./copy";
import { el } from "./dom";
import type { PageId } from "./pages";
import { nextTheme, type Theme } from "./theme";

export type ShellState = {
  readonly locale: Locale;
  readonly theme: Theme;
  readonly page: PageId;
};

export function renderFailure(root: HTMLElement, message: string): void {
  root.replaceChildren();
  const main = el("main", "fail");
  const text = el("p");
  text.textContent = message;
  main.append(text);
  root.append(main);
}

export function renderShell(
  root: HTMLElement,
  copy: SiteCopy,
  state: ShellState,
  onLocale: (locale: Locale) => void,
  onTheme: (theme: Theme) => void,
): HTMLElement {
  document.documentElement.lang = copy.lang;
  root.replaceChildren();

  const skip = el("a", "skip");
  skip.href = "#content";
  skip.textContent = copy.skip;

  const header = el("header", "top");
  const brand = el("a", "brand");
  brand.href = "./";
  const logo = el("img");
  logo.src = "./logo.png";
  logo.alt = "";
  logo.width = 48;
  logo.height = 48;
  const brandName = el("span");
  brandName.textContent = copy.title;
  brand.append(logo, brandName);

  const nav = el("nav");
  nav.setAttribute("aria-label", copy.title);
  const links: readonly (readonly [string, string, PageId])[] = [
    ["./", copy.navHome, "home"],
    ["./play.html", copy.navPlay, "play"],
    ["./online.html", copy.navOnline, "online"],
    ["./studio.html", copy.navStudio, "studio"],
    ["./history.html", copy.navHistory, "history"],
    ["./download.html", copy.navDownload, "download"],
    ["./join.html", copy.navJoin, "join"],
    ["./contact.html", copy.navContact, "contact"],
  ];
  for (const item of links) {
    const link = el("a");
    link.href = item[0];
    link.textContent = item[1];
    if (item[2] === state.page) {
      link.setAttribute("aria-current", "page");
    }
    nav.append(link);
  }

  const tools = el("div", "tools");
  const langButton = el("button");
  langButton.type = "button";
  langButton.textContent = state.locale === "zh" ? copy.langZh : copy.langEn;
  langButton.setAttribute(
    "aria-label",
    state.locale === "zh"
      ? `${copy.langZh} · ${copy.langEn}`
      : `${copy.langEn} · ${copy.langZh}`,
  );
  langButton.addEventListener("click", () => {
    onLocale(state.locale === "zh" ? "en" : "zh");
  });

  const themeButton = el("button");
  themeButton.type = "button";
  themeButton.textContent =
    state.theme === "light"
      ? copy.themeLight
      : state.theme === "dark"
        ? copy.themeDark
        : copy.themeNight;
  themeButton.setAttribute("aria-label", `${copy.themeLabel} · ${themeButton.textContent}`);
  themeButton.addEventListener("click", () => onTheme(nextTheme(state.theme)));
  tools.append(langButton, themeButton);
  header.append(brand, nav, tools);

  const main = el("main");
  main.id = "content";

  const footer = el("footer");
  const license = el("p");
  license.textContent = copy.footerLicense;
  footer.append(license);

  root.append(skip, header, main, footer);
  return main;
}
