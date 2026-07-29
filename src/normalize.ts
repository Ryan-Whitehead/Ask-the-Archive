import { createHash } from "node:crypto";
import type { RawFeedItem, ArchiveDoc } from "./types.js";

function toIsoDate(rfc2822: string): string {
  const parsed = new Date(rfc2822);
  if (isNaN(parsed.getTime())) {
    throw new Error(`Unparseable date: ${rfc2822}`);
  }
  return parsed.toISOString();
}

function stableId(source: string, url: string): string {
  const hash = createHash("sha256").update(`${source}:${url}`).digest("hex");

  // Return the first 32 chars (128 bits) as a stable identifier
  return hash.slice(0, 32);
}

export function normalize(raw: RawFeedItem): ArchiveDoc {
  return {
    id: stableId(raw.source, raw.url),
    title: raw.title,
    source: raw.source,
    publishedAt: toIsoDate(raw.publishedAtRaw),
    url: raw.url,
    text: raw.rawContent,
    ...(raw.author !== undefined && { author: raw.author }),
    ...(raw.tags !== undefined && { tags: raw.tags }),
  };
}

export function normalizeAll(items: RawFeedItem[]): ArchiveDoc[] {
  return items.map(normalize);
}
