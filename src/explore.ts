import { readFileSync } from "node:fs";
import { XMLParser } from "fast-xml-parser";

const rawXML = readFileSync("data/anthropic_news_rss.xml", "utf-8");

const parser = new XMLParser();
const parsed = parser.parse(rawXML) as RawFeed;

console.log(JSON.stringify(parsed, null, 2));

type RawItem = {
  guid: string;
  pubDate: string;
  title: string;
  link: string;
  description: string;
};

type RawFeed = {
  rss: {
    channel: {
      title: string;
      link: string;
      item: RawItem[];
    };
  };
};

function dedupeItems(items: RawItem[]): RawItem[] {
  const dedup = new Map<string, RawItem>();

  for (const item of items) {
    const existing = dedup.get(item.guid);

    if (!existing) {
      dedup.set(item.guid, item);
    } else {
      const existingDate = new Date(existing.pubDate);
      const newDate = new Date(item.pubDate);

      if (newDate.getTime() >= existingDate.getTime()) {
        dedup.set(item.guid, item);
      }
    }
  }
  return Array.from(dedup.values());
}

const items = parsed.rss.channel.item;

const deduped = dedupeItems(items);
console.log(deduped);
