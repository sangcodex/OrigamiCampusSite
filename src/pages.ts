export type PageId = "home" | "play" | "online" | "studio" | "download" | "join" | "contact";

export function isPageId(value: string | undefined): value is PageId {
  return (
    value === "home" ||
    value === "play" ||
    value === "online" ||
    value === "studio" ||
    value === "download" ||
    value === "join" ||
    value === "contact"
  );
}

export function documentTitleFor(
  page: PageId,
  titles: {
    readonly documentHome: string;
    readonly documentPlay: string;
    readonly documentOnline: string;
    readonly documentStudio: string;
    readonly documentDownload: string;
    readonly documentJoin: string;
    readonly documentContact: string;
  },
): string {
  switch (page) {
    case "home":
      return titles.documentHome;
    case "play":
      return titles.documentPlay;
    case "online":
      return titles.documentOnline;
    case "studio":
      return titles.documentStudio;
    case "download":
      return titles.documentDownload;
    case "join":
      return titles.documentJoin;
    case "contact":
      return titles.documentContact;
  }
}
