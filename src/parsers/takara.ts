import { XMLParser } from "fast-xml-parser";
import { readFileSync } from "node:fs";
import type { RawFeedItem } from "../types.js";

const parser = new XMLParser({
  isArray: (name) => name === "item",
  htmlEntities: true,
});

type TakaraRawItem = {
  guid: string;
  pubDate: string;
  title: string;
  link: string;
  description: string;
};

type TakaraFeed = {
  rss: {
    channel: {
      item: TakaraRawItem[];
    };
  };
};

export function parseTakaraFeed(rawXML: string): RawFeedItem[] {
  const parsed = parser.parse(rawXML) as TakaraFeed;
  const items = parsed.rss.channel.item;

  return items.map((item) => ({
    source: "takara-tldr",
    title: item.title,
    url: item.link,
    publishedAtRaw: item.pubDate,
    rawContent: item.description,
    contentFormat: "plaintext",
    needsScrape: false,
  }));
}

export function parseTakara(): RawFeedItem[] {
  const rawXML = readFileSync("data/takara_tldr.xml", "utf-8");
  return parseTakaraFeed(rawXML); // keep the XML-parsing logic separate if you want it testable
}
