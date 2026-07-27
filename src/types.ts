// ArchiveDoc converts all feeds into one common shape to compare

export interface ArchiveDoc {
  id: string;
  title: string;
  source: "mit-tech-review" | "techcrunch" | "takara-tldr" | "anthropic-news";
  publishedAt: string;
  url: string;
  text: string;
  author?: string;
  tags?: string[];
}
