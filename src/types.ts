// ArchiveDoc converts all feeds into one common shape to compare

export interface ArchiveDoc {
  id: string;
  title: string;
  source: "mit-tech-review" | "arstechnica" | "takara-tldr" | "ai-news";
  publishedAt: string;
  url: string;
  text: string;
  author?: string;
  tags?: string[];
}

export interface RawFeedItem {
  source: ArchiveDoc["source"];
  title: string;
  url: string;
  publishedAtRaw: string;
  rawContent: string;
  contentFormat: "plaintext" | "html";
  needsScrape: boolean;
  author?: string;
  tags?: string[];
}
