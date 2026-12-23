import type { SiteConfig } from "./config";
import type { SiteCopy } from "./copy";
import { el, shot } from "./dom";

export function renderHome(main: HTMLElement, copy: SiteCopy, config: SiteConfig): void {
  const hero = el("section", "hero");
  const heroCopy = el("div", "hero-copy");
  const kicker = el("p", "kicker");
  kicker.textContent = copy.heroKicker;
  const title = el("h1");
  title.textContent = copy.heroTitle;
  const body = el("p", "lead");
  body.textContent = copy.heroBody;
  const actions = el("div", "actions");
  const online = el("a", "action");
  online.href = "./online.html";
  online.textContent = copy.heroOnline;
  const action = el("a", "action secondary");
  action.href = "./download.html";
  action.textContent = copy.heroAction;
  actions.append(online, action);
  const note = el("p", "note");
  note.textContent = copy.heroNote;
  const extras = el("p", "text-links");
  for (const item of [
    ["./play.html", copy.homePlay],
    ["./join.html", copy.homeJoin],
    ["./contact.html", copy.homeContact],
  ] as const) {
    const link = el("a");
    link.href = item[0];
    link.textContent = item[1];
    extras.append(link);
  }
  const heroSponsor = el("a", "action");
  heroSponsor.href = `mailto:${config.contactEmail}`;
  heroSponsor.textContent = `${copy.sponsorAction} · ${config.contactEmail}`;
  heroCopy.append(kicker, title, body, actions, heroSponsor, note, extras);
  hero.append(
    heroCopy,
    shot("./campus-day.png", copy.shotDayAlt, copy.shotDayCaption, copy.imageError),
  );

  const spirit = el("section", "block");
  const spiritTitle = el("h2");
  spiritTitle.textContent = copy.spiritTitle;
  const spiritLead = el("p", "lead");
  spiritLead.textContent = copy.spiritLead;
  const spiritBody = el("p", "lead");
  spiritBody.textContent = copy.spiritBody;
  spirit.append(spiritTitle, spiritLead, spiritBody);

  const promo = el("section", "block");
  const promoTitle = el("h2");
  promoTitle.textContent = copy.promoTitle;
  const promoLead = el("p", "lead");
  promoLead.textContent = copy.promoLead;
  const list = el("ol", "modes");
  for (const item of copy.promoItems) {
    const row = el("li");
    const name = el("h3");
    name.textContent = item.name;
    const text = el("p");
    text.textContent = item.body;
    row.append(name, text);
    list.append(row);
  }
  promo.append(promoTitle, promoLead, list);

  const sponsor = el("section", "block");
  const sponsorTitle = el("h2");
  sponsorTitle.textContent = copy.sponsorTitle;
  const sponsorLead = el("p", "lead");
  sponsorLead.textContent = copy.sponsorLead;
  const sponsorBody = el("p", "lead");
  sponsorBody.textContent = copy.sponsorBody;
  const sponsorAction = el("a", "action");
  sponsorAction.href = `mailto:${config.contactEmail}`;
  sponsorAction.textContent = `${copy.sponsorAction} · ${config.contactEmail}`;
  sponsor.append(sponsorTitle, sponsorLead, sponsorBody, sponsorAction);

  main.append(hero, spirit, promo, sponsor);
}
