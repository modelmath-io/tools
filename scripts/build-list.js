// Writes docs/OPTIONS.md from the data, so the list and the command always agree.
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { codeGoes, CODING_MODELS, costOf, TEST } from "../data/coding-models.js";
import { modelsOf, NOT_FREE, SERVICES } from "../data/free-data.js";

const cell = (s) => String(s).replace(/\|/g, "\\|");
export function render() {
  return `# Private AI and open models: your options

Only a model on your own computer keeps your text with you. Each hosted service receives what you send. All of them cost nothing to start.

This page is made from [data/free-data.js](../data/free-data.js) by \`npm run docs\`. Do not edit it by hand.

| Where it runs | Where your text goes | Good for | Limit | Checked |
| --- | --- | --- | --- | --- |
${SERVICES.map((s) => `| [${cell(s.name)}](#${s.id}) | ${cell(s.data)} | ${cell(s.bestFor)} | ${cell(s.limit)} | ${s.checked} |`).join("\n")}

${SERVICES.map((s) => `<a id="${s.id}"></a>

## ${s.name} (${s.product})

- **Your text:** ${s.data}
- **Limit:** ${s.limit}. ${s.limitNote}
- **Card:** ${s.card}
- **Sign-up:** ${s.signup}
- **Privacy:** ${s.privacyText}
- **Use for:** ${s.use}
- **Models to start with:** ${modelsOf(s).map((m) => `\`${m.id}\`${m.open ? " (open model)" : " (not an open model)"}`).join(", ")}
- **Set up:** \`modelmath setup ${s.id}\`
- **Sources, checked ${s.checked}:** ${s.sources.map(([n, u]) => `[${n}](${u})`).join(", ")}`).join("\n\n")}

## Often listed as free, but not any more

${NOT_FREE.map((n) => `- [${n.name}](${n.url}): ${n.why}`).join("\n")}
`;
}
export function renderCoding() {
  const svc = (m) => SERVICES.find((s) => s.id === m.service);
  return `# Open models for coding

This page is made from [data/coding-models.js](../data/coding-models.js) by \`npm run docs\`. Do not edit it by hand.

| Command | Model | ${TEST.name} | Runs on | Cost | Where your code goes |
| --- | --- | --- | --- | --- | --- |
${CODING_MODELS.map((m) => `| \`modelmath code ${m.id}\` | [${m.name}](${m.source}), ${m.by} | ${m.score.toFixed(1)}% | ${svc(m).name}${m.memoryGB ? `, about ${m.memoryGB} GB of memory` : ""} | ${costOf(m)} | ${codeGoes(m, svc(m))} |`).join("\n")}

## Where the scores come from

${TEST.about} The coding assistant that \`modelmath code\` starts is not the one used in the test, so your results will differ.

${TEST.sources.map(([n, u]) => `[${n}](${u})`).join(", ")}. Checked ${TEST.checked}.

A model is listed only if it has a score on this one test, so the numbers can be compared. NVIDIA's own Nemotron 3 Ultra is not listed because we did not find a score for it there. You can still use it with \`modelmath connect opencode -s nvidia\`.
`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL("../docs/OPTIONS.md", import.meta.url), render());
  writeFileSync(new URL("../docs/CODING.md", import.meta.url), renderCoding());
}
