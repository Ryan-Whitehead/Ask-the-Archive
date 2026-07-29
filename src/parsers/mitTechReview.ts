import { readFileSync } from "node:fs";
import { parseWordPressFeed } from "./wordpress.js";

export function parseMitTechReview() {
  const rawXML = readFileSync("data/mit_technology_review.xml", "utf-8");
  return parseWordPressFeed(rawXML, "mit-tech-review");
}
