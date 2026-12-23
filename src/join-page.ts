import type { SiteConfig } from "./config";
import type { SiteCopy } from "./copy";
import { el, shot } from "./dom";

export function renderJoin(main: HTMLElement, copy: SiteCopy, config: SiteConfig): void {
  const title = el("h1");
  title.textContent = copy.joinTitle;
  const lead = el("p", "lead");
  lead.textContent = copy.joinLead;
  const list = el("ol", "modes");
  for (const item of copy.joinItems) {
    const row = el("li");
    const name = el("h2");
    name.textContent = item.name;
    const body = el("p");
    body.textContent = item.body;
    row.append(name, body);
    list.append(row);
  }
  const action = el("a", "action");
  action.href = `mailto:${config.contactEmail}`;
  action.textContent = `${copy.joinAction} · ${config.contactEmail}`;
  const made = el("section", "block");
  const madeTitle = el("h2");
  madeTitle.textContent = copy.madeTitle;
  const madeBody = el("p", "lead");
  madeBody.textContent = copy.madeBody;
  made.append(madeTitle, madeBody);
  main.append(
    title,
    lead,
    list,
    action,
    shot("./campus-night.png", copy.shotNightAlt, null, copy.imageError),
    made,
  );
}
