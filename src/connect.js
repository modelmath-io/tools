// Setup guides for other tools. The site's guides come from data/free-data.js. Only the parts that this command makes easier are added here.
import { TOOLS, toolGuide } from "../data/free-data.js";
import { UserError } from "./util.js";

export const CLI_TOOLS = [...TOOLS.filter((t) => t.id !== "terminal"), { id: "opencode", label: "OpenCode" }, { id: "aider", label: "Aider" }];

/** Settings passed to a program started with `modelmath run`. */
export const runEnv = (conn) => ({
  OPENAI_API_KEY: conn.key, OPENAI_BASE_URL: conn.base, OPENAI_API_BASE: conn.base,
  AI_KEY: conn.key, AI_BASE_URL: conn.base, AI_URL: `${conn.base}/chat/completions`, AI_MODEL: conn.model,
});

/** The key is named, never written, so the file is safe to commit. */
export const openCodeConfig = (conn) => ({
  $schema: "https://opencode.ai/config.json",
  model: `modelmath/${conn.model}`,
  provider: { modelmath: {
    npm: "@ai-sdk/openai-compatible", name: `${conn.svc.name} (ModelMath)`,
    options: { baseURL: "{env:AI_BASE_URL}", apiKey: "{env:AI_KEY}" },
    models: { [conn.model]: { name: conn.model } },
  } },
});

export function guideFor(toolId, conn, os) {
  if (!CLI_TOOLS.some((t) => t.id === toolId)) throw new UserError(`There is no guide for "${toolId}". Choose from: ${CLI_TOOLS.map((t) => t.id).join(", ")}.`);
  const svc = { ...conn.svc, model: conn.model, modelLabel: conn.svc.model === conn.model ? conn.svc.modelLabel : conn.model };
  const agentNote = toolGuide("cline", svc, os, conn.account).note;
  if (toolId === "opencode") return {
    steps: ["Install OpenCode: npm install -g opencode-ai", "In your project folder, save the block below as opencode.json, or run: modelmath connect opencode --write", "Start it with: modelmath run -- opencode"],
    blocks: [{ label: "opencode.json", code: JSON.stringify(openCodeConfig(conn), null, 2) }], note: agentNote, source: "https://opencode.ai/docs/providers",
  };
  if (toolId === "aider") return {
    steps: ["Install Aider: python -m pip install aider-install, then run: aider-install", "In your project folder, run the command below."],
    blocks: [{ label: "Start Aider", code: `modelmath run -- aider --model openai/${conn.model}` }], note: agentNote, source: "https://aider.chat/docs/llms/openai-compat.html",
  };
  const g = toolGuide(toolId, svc, os, conn.account);
  if (toolId === "python") return { ...g, steps: ["Install the library with the first box.", "Save the second box as ask.py.", "Run: modelmath run -- python ask.py"] };
  if (toolId === "cursor") return { ...g, unavailable: g.unavailable + " Try: modelmath ask, in Cursor's terminal." };
  if (g.unavailable || svc.local) return g;
  return { ...g, note: [g.note, "To put your saved key on the clipboard, run: modelmath copy-key"].filter(Boolean).join("\n") };
}
