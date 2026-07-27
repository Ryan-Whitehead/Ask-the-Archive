import { readFileSync } from "node:fs";
import { XMLParser } from "fast-xml-parser";
const rawXML = readFileSync(new URL("/data/anthropic-news.xml"));
const parser = new XMLParser();
const parsed = parser.parse(rawXML);
console.log(JSON.stringify(parsed, null, 2));
//# sourceMappingURL=explore.js.map