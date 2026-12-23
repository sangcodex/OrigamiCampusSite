export type Theme = "light" | "dark" | "night";

const THEME_KEY = "origami-campus-theme";

export function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark" || value === "night";
}

export function readTheme(): Theme {
  const stored = window.localStorage.getItem(THEME_KEY);
  return isTheme(stored) ? stored : "light";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset["theme"] = theme;
  window.localStorage.setItem(THEME_KEY, theme);
}

export function nextTheme(theme: Theme): Theme {
  switch (theme) {
    case "light":
      return "dark";
    case "dark":
      return "night";
    case "night":
      return "light";
  }
}
