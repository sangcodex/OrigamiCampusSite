import type { SiteCopy } from "./copy";
import { el } from "./dom";
import type { Release } from "./releases";

export type DownloadView =
  | { readonly status: "loading" }
  | { readonly status: "error" }
  | { readonly status: "ready"; readonly releases: readonly Release[] };

export function renderDownload(
  main: HTMLElement,
  copy: SiteCopy,
  view: DownloadView,
  onRetry: () => void,
): void {
  const title = el("h1");
  title.textContent = copy.downloadTitle;
  const lead = el("p", "lead");
  lead.textContent = copy.downloadLead;
  main.append(title, lead);

  if (view.status === "loading") {
    const loading = el("p", "status");
    loading.textContent = copy.downloadLoading;
    main.append(loading);
    return;
  }

  if (view.status === "error") {
    const error = el("p", "status");
    error.textContent = copy.downloadError;
    const retry = el("button", "action");
    retry.type = "button";
    retry.textContent = copy.downloadRetry;
    retry.addEventListener("click", onRetry);
    main.append(error, retry);
    return;
  }

  if (view.releases.length === 0) {
    const empty = el("div", "empty");
    const emptyTitle = el("p");
    emptyTitle.textContent = copy.downloadEmpty;
    const hint = el("p", "lead");
    hint.textContent = copy.downloadEmptyHint;
    empty.append(emptyTitle, hint);
    main.append(empty);
    return;
  }

  const list = el("ul", "releases");
  for (const release of view.releases) {
    const item = el("li");
    const name = el("h2");
    name.textContent = `${copy.downloadVersion} ${release.version}`;
    const platform = el("p");
    platform.textContent = `${copy.downloadPlatform} · ${release.platform}`;
    const note = el("p", "lead");
    note.textContent = release.note;
    const link = el("a", "action");
    link.href = release.href;
    link.textContent = copy.downloadAction;
    item.append(name, platform, note, link);
    list.append(item);
  }
  main.append(list);
}
