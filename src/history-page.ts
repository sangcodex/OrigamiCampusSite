/**
 * Standalone University History Hall renderer (history.html).
 * Presents Zhejiang Gongshang University's 1911-present commemorative chronology, motto seal,
 * three-campus memory lineage, in-game 3D History Hall callout, and multi-university co-creation.
 */
import type { SiteCopy } from "./copy";
import { el } from "./dom";

export function renderHistory(
  main: HTMLElement,
  copy: SiteCopy,
  activeChapterId: string,
  onSelectChapter: (chapterId: string) => void,
): void {
  const history = copy.history;
  const chapters = history.chapters;
  const foundIndex = chapters.findIndex((chapter) => chapter.id === activeChapterId);
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const selected = chapters[activeIndex];
  if (selected === undefined) {
    throw new Error("history chapters copy is empty");
  }

  const totalChapters = String(chapters.length).padStart(2, "0");

  // 1. Commemorative Header & Motto Plaque
  const hero = el("section", "history-hero");

  const heroCopy = el("div", "history-hero-copy");
  const kicker = el("p", "kicker history-kicker");
  kicker.textContent = history.kicker;

  const heading = el("h1", "history-title");
  heading.textContent = history.title;

  const lead = el("p", "lead");
  lead.textContent = history.lead;

  const statsList = el("dl", "history-stats");
  statsList.setAttribute("aria-label", history.statsAriaLabel);
  for (const stat of history.stats) {
    const statItem = el("div", "history-stat-card");
    const statLabel = el("dt", "history-stat-label");
    statLabel.textContent = stat.label;
    const statValue = el("dd", "history-stat-value");
    statValue.textContent = stat.value;
    const statDetail = el("dd", "history-stat-detail");
    statDetail.textContent = stat.detail;
    statItem.append(statLabel, statValue, statDetail);
    statsList.append(statItem);
  }

  heroCopy.append(kicker, heading, lead, statsList);

  const mottoCard = el("aside", "history-motto-card");
  mottoCard.setAttribute("aria-label", history.mottoKicker);

  const mottoInner = el("div", "history-motto-inner");
  const mottoKicker = el("p", "history-motto-kicker");
  mottoKicker.textContent = history.mottoKicker;

  const mottoSeal = el("div", "history-motto-seal");
  const mottoText = el("p", "history-motto-text");
  mottoText.textContent = history.mottoTitle;
  const mottoSubtitle = el("p", "history-motto-subtitle");
  mottoSubtitle.textContent = history.mottoSubtitle;
  mottoSeal.append(mottoText, mottoSubtitle);

  const mottoGrid = el("ol", "history-motto-grid");
  for (const item of history.mottoChars) {
    const li = el("li", "history-motto-item");
    const glyph = el("span", "history-motto-glyph");
    glyph.textContent = item.glyph;
    const meaning = el("span", "history-motto-meaning");
    meaning.textContent = item.meaning;
    li.append(glyph, meaning);
    mottoGrid.append(li);
  }

  const mottoProvenance = el("p", "history-motto-provenance");
  mottoProvenance.textContent = history.mottoProvenance;

  mottoInner.append(mottoKicker, mottoSeal, mottoGrid, mottoProvenance);
  mottoCard.append(mottoInner);
  hero.append(heroCopy, mottoCard);

  // 2. Interactive 8-Chapter Chronological Exhibition Gallery
  const gallery = el("section", "block history-section");
  gallery.id = "chronology";

  const galleryKicker = el("p", "kicker history-kicker");
  galleryKicker.textContent = history.galleryKicker;
  const galleryTitle = el("h2");
  galleryTitle.textContent = history.galleryTitle;
  const galleryLead = el("p", "lead");
  galleryLead.textContent = history.galleryLead;

  const tabList = el("div", "history-timeline-tabs");
  tabList.setAttribute("role", "tablist");
  tabList.setAttribute("aria-label", history.tablistAriaLabel);

  chapters.forEach((chapter, index) => {
    const isSelected = chapter.id === selected.id;
    const tab = el("button", "history-tab");
    tab.type = "button";
    tab.id = `history-tab-${chapter.id}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "history-chapter-panel");
    tab.setAttribute("aria-selected", isSelected ? "true" : "false");
    tab.tabIndex = isSelected ? 0 : -1;

    const topRow = el("span", "history-tab-top");
    const numSpan = el("span", "history-tab-num");
    numSpan.textContent = chapter.number;
    const periodSpan = el("span", "history-tab-period");
    periodSpan.textContent = chapter.period;
    topRow.append(numSpan, periodSpan);

    const titleSpan = el("span", "history-tab-title");
    titleSpan.textContent = chapter.title;

    tab.append(topRow, titleSpan);
    tab.addEventListener("click", () => {
      onSelectChapter(chapter.id);
    });
    tab.addEventListener("keydown", (event) => {
      let targetIndex: number | null = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        targetIndex = (index + 1) % chapters.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        targetIndex = (index - 1 + chapters.length) % chapters.length;
      } else if (event.key === "Home") {
        targetIndex = 0;
      } else if (event.key === "End") {
        targetIndex = chapters.length - 1;
      }
      if (targetIndex !== null) {
        const target = chapters[targetIndex];
        if (target !== undefined) {
          event.preventDefault();
          onSelectChapter(target.id);
          const nextTab = document.getElementById(`history-tab-${target.id}`);
          if (nextTab instanceof HTMLButtonElement) {
            nextTab.focus();
          }
        }
      }
    });
    tabList.append(tab);
  });

  const reader = el("article", "history-reader");
  reader.id = "history-chapter-panel";
  reader.setAttribute("role", "tabpanel");
  reader.setAttribute("aria-labelledby", `history-tab-${selected.id}`);

  const readerMeta = el("div", "history-reader-meta");
  const chapterBadge = el("span", "history-chapter-badge");
  chapterBadge.textContent = `${history.chapterBadgeLabel} ${selected.number} / ${totalChapters}`;
  const periodPill = el("span", "history-period-pill");
  periodPill.textContent = selected.period;
  const locationTag = el("span", "history-location-tag");
  locationTag.textContent = `${history.locationLabel}: ${selected.location}`;
  readerMeta.append(chapterBadge, periodPill, locationTag);

  const readerTitle = el("h3", "history-reader-title");
  readerTitle.textContent = selected.title;

  const milestoneBox = el("div", "history-milestone");
  const milestoneLabel = el("span", "history-milestone-label");
  milestoneLabel.textContent = history.milestoneLabel;
  const milestoneText = el("p", "history-milestone-text");
  milestoneText.textContent = selected.milestone;
  milestoneBox.append(milestoneLabel, milestoneText);

  const readerBody = el("p", "history-reader-body");
  readerBody.textContent = selected.body;

  const progressRail = el("div", "history-progress-rail");
  progressRail.setAttribute("aria-hidden", "true");
  chapters.forEach((chapter, index) => {
    const pip = el("span", "history-progress-pip");
    if (index === activeIndex) {
      pip.classList.add("is-active");
    } else if (index < activeIndex) {
      pip.classList.add("is-visited");
    }
    pip.dataset["chapter"] = chapter.number;
    progressRail.append(pip);
  });

  const readerNav = el("div", "history-reader-nav");
  const prevChapter = activeIndex > 0 ? chapters[activeIndex - 1] : undefined;
  const nextChapter = activeIndex + 1 < chapters.length ? chapters[activeIndex + 1] : undefined;

  const prevButton = el("button", "action secondary history-nav-btn");
  prevButton.type = "button";
  prevButton.textContent =
    prevChapter !== undefined
      ? `${history.prevChapter} · ${prevChapter.number}`
      : history.prevChapter;
  prevButton.disabled = prevChapter === undefined;
  if (prevChapter !== undefined) {
    prevButton.addEventListener("click", () => {
      onSelectChapter(prevChapter.id);
    });
  }

  const counter = el("span", "history-reader-counter");
  counter.textContent = `${selected.number} / ${totalChapters}`;

  const nextButton = el("button", "action history-nav-btn");
  nextButton.type = "button";
  nextButton.textContent =
    nextChapter !== undefined
      ? `${history.nextChapter} · ${nextChapter.number}`
      : history.nextChapter;
  nextButton.disabled = nextChapter === undefined;
  if (nextChapter !== undefined) {
    nextButton.addEventListener("click", () => {
      onSelectChapter(nextChapter.id);
    });
  }

  readerNav.append(prevButton, counter, nextButton);
  reader.append(readerMeta, readerTitle, milestoneBox, readerBody, progressRail, readerNav);

  gallery.append(galleryKicker, galleryTitle, galleryLead, tabList, reader);

  // 3. Three-Campus Memory Lineage Grid
  const campusesSection = el("section", "block history-section");
  campusesSection.id = "campuses-lineage";

  const campusesKicker = el("p", "kicker history-kicker");
  campusesKicker.textContent = history.campusesKicker;
  const campusesTitle = el("h2");
  campusesTitle.textContent = history.campusesTitle;
  const campusesLead = el("p", "lead");
  campusesLead.textContent = history.campusesLead;

  const campusGrid = el("ul", "history-campus-grid");
  for (const campus of history.campuses) {
    const card = el("li", "history-campus-card");

    const cardHeader = el("div", "history-campus-top");
    const era = el("span", "history-campus-era");
    era.textContent = campus.era;
    const tag = el("span", "history-campus-tag");
    tag.textContent = campus.tag;
    cardHeader.append(era, tag);

    const name = el("h3", "history-campus-name");
    name.textContent = campus.name;

    const address = el("p", "history-campus-address");
    address.textContent = campus.address;

    const body = el("p", "history-campus-body");
    body.textContent = campus.body;

    card.append(cardHeader, name, address, body);
    campusGrid.append(card);
  }

  campusesSection.append(campusesKicker, campusesTitle, campusesLead, campusGrid);

  // 4. In-Game 3D History Hall Callout & Multi-University Co-Creation
  const calloutsSection = el("section", "block history-section");
  calloutsSection.id = "in-game-and-cocreate";

  const calloutGrid = el("div", "history-callout-grid");

  const card3d = el("article", "history-callout-card history-callout-3d");
  const badge3d = el("p", "history-callout-badge");
  badge3d.textContent = history.callout3dBadge;
  const title3d = el("h2", "history-callout-title");
  title3d.textContent = history.callout3dTitle;
  const body3d = el("p", "history-callout-body");
  body3d.textContent = history.callout3dBody;

  const keycapList = el("ul", "history-keycaps");
  for (const item of history.callout3dKeycaps) {
    const li = el("li", "history-keycap-item");
    const kbd = el("kbd", "history-kbd");
    kbd.textContent = item.key;
    const label = el("span", "history-keycap-label");
    label.textContent = item.label;
    li.append(kbd, label);
    keycapList.append(li);
  }

  const actions3d = el("div", "actions");
  const downloadLink = el("a", "action");
  downloadLink.href = "./download.html";
  downloadLink.textContent = history.callout3dDownloadCta;
  const studioLink = el("a", "action secondary");
  studioLink.href = "./studio.html";
  studioLink.textContent = history.callout3dStudioCta;
  actions3d.append(downloadLink, studioLink);
  card3d.append(badge3d, title3d, body3d, keycapList, actions3d);

  const cardCoCreate = el("article", "history-callout-card history-callout-cocreate");
  const badgeCoCreate = el("p", "history-callout-badge");
  badgeCoCreate.textContent = history.cocreateBadge;
  const titleCoCreate = el("h2", "history-callout-title");
  titleCoCreate.textContent = history.cocreateTitle;
  const bodyCoCreate = el("p", "history-callout-body");
  bodyCoCreate.textContent = history.cocreateBody;

  const schoolPills = el("ul", "history-school-pills");
  for (const school of history.cocreateSchools) {
    const pill = el("li", "history-school-pill");
    pill.textContent = school;
    schoolPills.append(pill);
  }

  const actionsCoCreate = el("div", "actions");
  const joinLink = el("a", "action");
  joinLink.href = "./join.html";
  joinLink.textContent = history.cocreateJoinCta;
  const campusesLink = el("a", "action secondary");
  campusesLink.href = "./play.html#campuses";
  campusesLink.textContent = history.cocreateCampusesCta;
  actionsCoCreate.append(joinLink, campusesLink);
  cardCoCreate.append(badgeCoCreate, titleCoCreate, bodyCoCreate, schoolPills, actionsCoCreate);

  calloutGrid.append(card3d, cardCoCreate);
  calloutsSection.append(calloutGrid);

  // 5. Public-Source Disclaimer Colophon
  const disclaimer = el("aside", "history-disclaimer");
  disclaimer.setAttribute("aria-label", history.disclaimerLabel);
  const disclaimerLabel = el("span", "history-disclaimer-label");
  disclaimerLabel.textContent = history.disclaimerLabel;
  const disclaimerBody = el("p", "history-disclaimer-body");
  disclaimerBody.textContent = history.disclaimerBody;
  disclaimer.append(disclaimerLabel, disclaimerBody);

  main.append(hero, gallery, campusesSection, calloutsSection, disclaimer);
}
