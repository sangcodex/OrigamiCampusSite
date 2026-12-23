import type { SiteCopy } from "./copy";
import { el, shot } from "./dom";

export function renderPlay(
  main: HTMLElement,
  copy: SiteCopy,
  campusId: string,
  onCampus: (campusId: string) => void,
): void {
  const heading = el("h1");
  heading.textContent = copy.playTitle;

  const modes = el("section", "block");
  const modesTitle = el("h2");
  modesTitle.textContent = copy.modesTitle;
  const modesLead = el("p", "lead");
  modesLead.textContent = copy.modesLead;
  const modeList = el("ol", "modes");
  for (const mode of copy.modes) {
    const item = el("li");
    const name = el("h3");
    name.textContent = mode.name;
    const body = el("p");
    body.textContent = mode.body;
    item.append(name, body);
    modeList.append(item);
  }
  const travel = el("div", "travel");
  const travelCopy = el("div");
  const travelTitle = el("h3");
  travelTitle.textContent = copy.travelTitle;
  const travelBody = el("p");
  travelBody.textContent = copy.travelBody;
  travelCopy.append(travelTitle, travelBody);
  travel.append(travelCopy, shot("./travel.png", copy.shotTravelAlt, null, copy.imageError));
  modes.append(modesTitle, modesLead, modeList, travel);

  const online = el("section", "block");
  const onlineTitle = el("h2");
  onlineTitle.textContent = copy.onlineTitle;
  const onlineLead = el("p", "lead");
  onlineLead.textContent = copy.onlineLead;
  const onlineLink = el("a", "action");
  onlineLink.href = "./online.html";
  onlineLink.textContent = copy.heroOnline;
  online.append(onlineTitle, onlineLead, onlineLink);

  const campuses = el("section", "block");
  const campusesTitle = el("h2");
  campusesTitle.textContent = copy.campusesTitle;
  const campusesLead = el("p", "lead");
  campusesLead.textContent = copy.campusesLead;
  const campusLayout = el("div", "campus-layout");
  const tabList = el("div", "tabs");
  tabList.setAttribute("role", "tablist");
  const selected = copy.campuses.find((campus) => campus.id === campusId) ?? copy.campuses[0];
  if (selected === undefined) {
    throw new Error("campus copy is empty");
  }
  for (const campus of copy.campuses) {
    const tab = el("button");
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.id = `tab-${campus.id}`;
    tab.setAttribute("aria-controls", "campus-panel");
    tab.setAttribute("aria-selected", campus.id === selected.id ? "true" : "false");
    tab.textContent = campus.name;
    tab.addEventListener("click", () => onCampus(campus.id));
    tabList.append(tab);
  }
  const panel = el("div", "campus-panel");
  panel.id = "campus-panel";
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", `tab-${selected.id}`);
  const campusName = el("h3");
  campusName.textContent = selected.name;
  const campusBody = el("p");
  campusBody.textContent = selected.body;
  panel.append(campusName, campusBody);
  campusLayout.append(
    tabList,
    panel,
    shot("./journal.png", copy.shotJournalAlt, copy.shotJournalCaption, copy.imageError),
  );
  campuses.append(campusesTitle, campusesLead, campusLayout);
  main.append(heading, modes, online, campuses);
}
