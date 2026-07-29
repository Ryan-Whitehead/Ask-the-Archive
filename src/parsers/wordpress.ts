import { XMLParser } from "fast-xml-parser";
import * as cheerio from "cheerio";
import type { RawFeedItem, ArchiveDoc } from "../types.js";

const parser = new XMLParser({
  isArray: (name) => name === "item" || name === "category",
  htmlEntities: true,
  removeNSPrefix: true,
});

type WPRawItem = {
  title: string;
  link: string;
  creator?: string;
  pubDate: string;
  category: string[];
  guid: string | { text: string };
  description?: string;
  encoded?: string;
};

type WPFeed = {
  rss: {
    channel: {
      item: WPRawItem[];
    };
  };
};

function stripWordPressBoilerplate(html: string): string {
  let cleaned = html.replace(
    /<p>\s*The post .*? appeared first on .*?\.\s*<\/p>/is,
    "",
  );

  // AI News: strip everything from the first UTM-tagged promo link onward
  const promoMarker = cleaned.search(/utm_campaign=world-series/i);
  if (promoMarker !== -1) {
    // walk back to the nearest preceding <p or <figure to cut a clean block boundary
    const cutPoint = cleaned.lastIndexOf("<", promoMarker);
    cleaned = cleaned.slice(
      0,
      cutPoint > -1 ? cleaned.lastIndexOf("<p", cutPoint) : promoMarker,
    );
  }

  return cleaned;
}

function htmlToPlainText(html: string): string {
  const cleaned = stripWordPressBoilerplate(html);
  const $ = cheerio.load(cleaned);
  $("script, style").remove();

  const blocks = $("p, li, h1, h2, h3, h4")
    .map((_, el) => $(el).text().trim())
    .get()
    .filter(Boolean);

  return blocks
    .join("\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function normalizeTags(tags: string | string[] | undefined): string[] {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags;
  return [tags];
}

export function parseWordPressFeed(
  rawXML: string,
  source: ArchiveDoc["source"],
): RawFeedItem[] {
  const parsed = parser.parse(rawXML) as WPFeed;
  const items = parsed.rss.channel.item;

  return items.map((item) => {
    const rawHtml = item.encoded ?? item.description ?? "";
    return {
      source,
      title: item.title,
      url: item.link,
      publishedAtRaw: item.pubDate,
      rawContent: htmlToPlainText(rawHtml),
      contentFormat: "plaintext" as const,
      needsScrape: false,
      ...(item.creator?.trim() && { author: item.creator.trim() }),
      tags: normalizeTags(item.category),
    };
  });
}
