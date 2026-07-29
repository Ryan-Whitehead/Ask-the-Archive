import { readFileSync } from "node:fs";
import { parseWordPressFeed } from "./wordpress.js";

export function parseAiNews() {
  const rawXML = readFileSync("data/artificialintelligence-news.xml", "utf-8");
  return parseWordPressFeed(rawXML, "ai-news");
}
