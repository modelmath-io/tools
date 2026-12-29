// Writes docs/OPTIONS.md from the data, so the list and the command always agree.
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { codeGoes, CODING_MODELS, costOf, TEST } from "../data/coding-models.js";
import { modelsOf, NOT_FREE, SERVICES, signupLink } from "../data/free-data.js";

import { setupSteps } from "../src/services.js";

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
- **Set up:** \`modelmath setup ${s.id}\`, with [step-by-step help](KEYS.md#${s.id})
- **Sources, checked ${s.checked}:** ${s.sources.map(([n, u]) => `[${n}](${u})`).join(", ")}`).join("\n\n")}

## Often listed as free, but not any more

${NOT_FREE.map((n) => `- [${n.name}](${n.url}): ${n.why}`).join("\n")}
`;
}
export function renderKeys() {
  const hosted = SERVICES.filter((s) => !s.local), local = SERVICES.find((s) => s.local);
  const steps = (s) => setupSteps(s).map((t, i) => `${i + 1}. ${t}`).join("\n");
  return `# How to get a key

This page is made from [data/free-data.js](../data/free-data.js) by \`npm run docs\`. Do not edit it by hand.

A key is like a password that lets this tool use your account with a hosted service. You get your own from the service's website. **You need one only for a hosted service.** Models on your own computer need no key.

| Service | Get a key | Sign-up |
| --- | --- | --- |
${hosted.map((s) => `| [${cell(s.name)}](#${s.id}) | [Open the page](${signupLink(s).url}) | ${cell(s.signup)} |`).join("\n")}

${hosted.map((s) => `<a id="${s.id}"></a>

## ${s.name}

${steps(s)}
${setupSteps(s).length + 1}. Run \`modelmath setup ${s.id}\`${s.needsAccount ? ", enter your Account ID" : ""} and paste the key when asked. It stays hidden while you paste.

**[Open the ${s.name} page](${signupLink(s).url})**${signupLink(s).note ? `. ${signupLink(s).note}` : ""}

Your text: ${s.data}. Checked ${s.checked}.`).join("\n\n")}

<a id="${local.id}"></a>

## No key: use your own computer

${steps(local)}
${setupSteps(local).length + 1}. Run \`modelmath setup ${local.id}\`.

**[Download Ollama](${local.keyUrl})**

## Keep your key safe

- Never paste a key into a chat, an issue, a web page or a file that you share.
- Do not type it as part of a command, because your terminal saves commands in its history.
- If a key leaks, delete it on the service's website and create a new one.
- On OpenRouter, set a spending limit when you create the key.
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
  writeFileSync(new URL("../docs/KEYS.md", import.meta.url), renderKeys());
}
