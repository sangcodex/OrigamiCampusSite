import type { SiteConfig } from "./config";
import type { SiteCopy } from "./copy";
import { el } from "./dom";

export function renderOnline(main: HTMLElement, copy: SiteCopy, config: SiteConfig): void {
  const title = el("h1");
  title.textContent = copy.onlineTitle;
  const lead = el("p", "lead");
  lead.textContent = copy.onlineLead;

  const stage = el("div", "stage");
  const frame = el("iframe", "game-frame");
  frame.title = copy.onlineFrameTitle;
  frame.src = config.webgameUrl;
  frame.allow = "fullscreen; autoplay; gamepad";
  frame.allowFullscreen = true;
  stage.append(frame);

  const status = el("p", "status");
  status.textContent = copy.onlineLoading;
  const retry = el("button", "action");
  retry.type = "button";
  retry.textContent = copy.onlineRetry;
  retry.hidden = true;

  frame.addEventListener("load", () => {
    status.hidden = true;
    retry.hidden = true;
  });
  frame.addEventListener("error", () => {
    status.hidden = false;
    status.textContent = copy.onlineError;
    retry.hidden = false;
  });
  retry.addEventListener("click", () => {
    status.hidden = false;
    status.textContent = copy.onlineLoading;
    retry.hidden = true;
    frame.src = config.webgameUrl;
  });

  const open = el("a", "action secondary");
  open.href = config.webgameUrl;
  open.target = "_blank";
  open.rel = "noopener";
  open.textContent = copy.onlineOpen;

  const note = el("p", "note");
  note.textContent = copy.onlineNote;

  main.append(title, lead, stage, status, retry, open, note);
}
