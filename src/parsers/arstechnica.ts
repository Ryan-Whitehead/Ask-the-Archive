import { readFileSync } from "node:fs";
import { parseWordPressFeed } from "./wordpress.js";

export function parseArsTechnica() {
  const rawXML = readFileSync("data/arstechnica_technology-lab.xml", "utf-8");
  return parseWordPressFeed(rawXML, "arstechnica");
}
