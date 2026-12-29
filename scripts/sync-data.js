// Copies the service data from the ModelMath site, which is where it is maintained.
//   node scripts/sync-data.js ../modelmath/public/free-data.js          copy it here
//   node scripts/sync-data.js ../modelmath/public/free-data.js --check  only report a difference
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [from, flag] = process.argv.slice(2);
if (!from) { console.error("Name the site's file, such as ../modelmath/public/free-data.js"); process.exit(1); }
const here = new URL("../data/free-data.js", import.meta.url);
if (readFileSync(from, "utf8") === readFileSync(here, "utf8")) { console.log("Already the same."); process.exit(0); }
if (flag === "--check") { console.error("The site's data is different. Run this again without --check."); process.exit(1); }
const site = await import(pathToFileURL(resolve(from)).href);
if (!site.SERVICES?.length) throw new Error("That file has no service list.");
copyFileSync(from, here);
const { render, renderCoding, renderKeys } = await import("./build-list.js");
writeFileSync(new URL("../docs/OPTIONS.md", import.meta.url), render());
writeFileSync(new URL("../docs/CODING.md", import.meta.url), renderCoding());
writeFileSync(new URL("../docs/KEYS.md", import.meta.url), renderKeys());
console.log("Copied, and the pages in docs are updated. Run npm test before you commit.");
