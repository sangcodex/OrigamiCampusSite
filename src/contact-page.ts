import type { SiteConfig } from "./config";
import type { SiteCopy } from "./copy";
import { el } from "./dom";

export function renderContact(main: HTMLElement, copy: SiteCopy, config: SiteConfig): void {
  const title = el("h1");
  title.textContent = copy.contactTitle;
  const lead = el("p", "lead");
  lead.textContent = copy.contactLead;
  const body = el("p", "lead");
  body.textContent = copy.contactBody;
  const action = el("a", "action");
  action.href = `mailto:${config.contactEmail}`;
  action.textContent = `${copy.contactAction} · ${config.contactEmail}`;
  main.append(title, lead, body, action);
}
