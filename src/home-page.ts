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
  const studio = el("a", "action secondary");
  studio.href = "./studio.html";
  studio.textContent = copy.heroStudio;
  const action = el("a", "action secondary");
  action.href = "./download.html";
  action.textContent = copy.heroAction;
  actions.append(online, studio, action);
  const note = el("p", "note");
  note.textContent = copy.heroNote;
  const extras = el("p", "text-links");
  const extraLinks: readonly (readonly [string, string])[] = [
    ["./play.html", copy.homePlay],
    ["./join.html", copy.homeJoin],
    ["./contact.html", copy.homeContact],
  ];
  for (const item of extraLinks) {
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

  const showcase = el("section", "block showcase-block");
  const showcaseKicker = el("p", "kicker");
  showcaseKicker.textContent = copy.homeShowcase.kicker;
  const showcaseTitle = el("h2");
  showcaseTitle.textContent = copy.homeShowcase.title;
  const showcaseLead = el("p", "lead");
  showcaseLead.textContent = copy.homeShowcase.lead;
  const showcaseActions = el("div", "actions");
  const showcaseStudioCta = el("a", "action");
  showcaseStudioCta.href = "./studio.html";
  showcaseStudioCta.textContent = copy.homeShowcase.studioCta;
  const showcaseCampusesCta = el("a", "action secondary");
  showcaseCampusesCta.href = "./play.html#campuses";
  showcaseCampusesCta.textContent = copy.homeShowcase.campusesCta;
  showcaseActions.append(showcaseStudioCta, showcaseCampusesCta);

  const showcaseShots = el("div", "showcase-shots");
  for (const item of copy.homeShowcase.shots) {
    showcaseShots.append(shot(item.src, item.alt, item.caption, copy.imageError));
  }

  const highlightGrid = el("ul", "highlight-grid");
  for (const item of copy.homeShowcase.highlights) {
    const card = el("li", "highlight-card");
    const name = el("h3");
    name.textContent = item.name;
    const text = el("p");
    text.textContent = item.body;
    card.append(name, text);
    highlightGrid.append(card);
  }
  showcase.append(
    showcaseKicker,
    showcaseTitle,
    showcaseLead,
    showcaseActions,
    showcaseShots,
    highlightGrid,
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

  main.append(hero, showcase, spirit, promo, sponsor);
}
