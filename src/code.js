// `modelmath code`: pick a tested open model, then start OpenCode with it.
import { existsSync } from "node:fs";
import { totalmem } from "node:os";
import { join } from "node:path";
import { codeGoes, CODING_MODELS, costOf, sessionCost, TEST } from "../data/coding-models.js";
import { keyInfo, listModels } from "./api.js";
import { runEnv } from "./connect.js";
import { findProgram, runProgram } from "./process.js";
import { question } from "./prompt.js";
import { connection, getService } from "./services.js";
import { load, save } from "./store.js";
import { UserError } from "./util.js";

const note = (s = "") => { process.stderr.write(s + "\n"); };
const memoryGB = () => totalmem() / 2 ** 30;

export function pickModel(id) {
  const m = CODING_MODELS.find((x) => x.id === id);
  if (!m) throw new UserError(`There is no coding model called "${id}". Choose from: ${CODING_MODELS.map((x) => x.id).join(", ")}.`);
  return m;
}

export function table() {
  const rows = CODING_MODELS.map((m) => {
    const s = getService(m.service);
    return `  ${m.id.padEnd(11)}${`${m.name}, on ${m.memoryGB ? "your computer" : s.name}`.padEnd(38)}${m.score.toFixed(1)}%\n             ${costOf(m)}\n             Your code: ${codeGoes(m, s)}.${m.memoryGB ? ` Needs about ${m.memoryGB} GB of memory.` : ""}`;
  });
  return `Open models for coding, with their ${TEST.name} score\n\n${rows.join("\n\n")}\n\n${TEST.about}\nChecked ${TEST.checked}: ${TEST.sources[0][1]}`;
}

/** Passed to OpenCode in memory, so no file in the project changes. Names the key instead of containing it. */
export function sessionConfig(pick, conn, { interactive = true } = {}) {
  const options = {};
  if (pick.effort) options.reasoningEffort = pick.effort;
  // OpenRouter refuses a request that no company will serve at or below this price, or without keeping the code.
  if (pick.cap) options.provider = { max_price: pick.cap, data_collection: "deny" };
  const model = `modelmath/${conn.model}`;
  return {
    $schema: "https://opencode.ai/config.json",
    model, small_model: model, // without small_model, OpenCode may send session titles to another company's model
    enabled_providers: ["modelmath"], share: "disabled",
    ...(interactive ? { permission: { edit: "ask", bash: "ask" } } : {}),
    provider: { modelmath: {
      npm: "@ai-sdk/openai-compatible", name: `${conn.svc.name} (ModelMath)`,
      options: { baseURL: "{env:AI_BASE_URL}", apiKey: "{env:AI_KEY}" },
      models: { [conn.model]: {
        name: pick.name, tool_call: true, reasoning: true, limit: { context: conn.svc.local ? 64000 : 200000, output: conn.svc.local ? 8000 : 32000 },
        ...(pick.reasoningField ? { interleaved: { field: pick.reasoningField } } : {}),
        ...(Object.keys(options).length ? { options } : {}),
      } },
    } },
  };
}

async function choose(saved) {
  note(table() + "\n");
  const last = CODING_MODELS.some((m) => m.id === saved) ? saved : CODING_MODELS[0].id;
  return pickModel((await question(`Your choice [${last}]: `)).toLowerCase() || last);
}

const yes = async (text) => /^y(es)?$/i.test(await question(text));

/** Paid models need a clear yes, once per model and price. The limit on the key itself is the person's real safety net. */
async function confirmPaid(pick, conn, config, tty) {
  const agreed = config.paid?.[pick.id], same = agreed && agreed.prompt === pick.cap.prompt && agreed.completion === pick.cap.completion;
  const key = await keyInfo(conn);
  note(`${pick.name} is paid. OpenRouter charges your account: ${costOf(pick).replace("Paid by you, ", "")}.`);
  note(`A long session (2 million tokens read, 50,000 written) costs at most ${sessionCost(pick)}. OpenRouter may add a fee when you buy credit.`);
  if (key.limit == null) note("Your key has no spending limit. Set one first, at https://openrouter.ai/keys, so a runaway session cannot use all your credit.");
  else note(`Your key's spending limit has $${Number(key.limit_remaining ?? 0).toFixed(2)} left.`);
  if (same) return config;
  if (!tty) throw new UserError(`Paid models need your agreement first. Run this in a terminal: modelmath code ${pick.id}`);
  if (!(await yes(`Use this paid model${key.limit == null ? " without a spending limit" : ""}? Type yes to agree: `))) throw new UserError("Nothing was started, and nothing was charged. See the models with no cost: modelmath code --list");
  return { ...config, paid: { ...config.paid, [pick.id]: pick.cap } };
}

export async function code(id, { rest = [], setup } = {}) {
  const tty = Boolean(process.stdin.isTTY);
  let config = load();
  if (!id && !tty) throw new UserError("Name a model, such as: modelmath code kimi. See them all with: modelmath code --list");
  const pick = id ? pickModel(id) : await choose(config.coding);
  const svc = getService(pick.service);

  if (pick.memoryGB && memoryGB() < pick.memoryGB * 0.9)
    throw new UserError(`${pick.name} needs about ${pick.memoryGB} GB of memory, and this computer has ${Math.round(memoryGB())} GB.\nSmaller models make too many mistakes for this kind of work. For private code, use modelmath review with a local model.\nOtherwise, choose a hosted model: modelmath code --list`);

  // A first-time service is set up on the way, without changing the service that other commands use.
  if (svc.local ? !config.services[svc.id] : !(config.services[svc.id]?.key || process.env[`MODELMATH_${svc.id.toUpperCase()}_KEY`])) {
    if (!tty) throw new UserError(`${svc.name} is not set up yet. Run: modelmath setup ${svc.id}`);
    if (!svc.local) {
      const before = config.current;
      await setup(svc.id, config);
      config = load();
      if (before) { config.current = before; save(config); }
      note();
    }
  }
  const conn = connection(svc, config, { model: pick.model, paid: Boolean(pick.cap) });

  if (!(await listModels(conn, { all: true })).includes(pick.model)) {
    if (!svc.local) throw new UserError(`${svc.name} does not offer ${pick.name} any more. Choose another: modelmath code --list`);
    if (!tty || /^n/i.test(await question(`${pick.name} is a ${pick.downloadGB} GB download. Download it now? [Y/n]: `))) throw new UserError(`To download it later, run: ollama pull ${pick.model}`);
    if (await runProgram("ollama", ["pull", pick.model], process.env)) throw new UserError(`The download did not finish. Run: ollama pull ${pick.model}`);
  }
  if (pick.cap) config = await confirmPaid(pick, conn, config, tty);

  if (!findProgram("opencode")) {
    if (!tty || /^n/i.test(await question("OpenCode, the coding assistant, is not installed. Install it now with npm? [Y/n]: "))) throw new UserError("Install it with: npm install -g opencode-ai");
    if (await runProgram("npm", ["install", "-g", "opencode-ai"], process.env)) throw new UserError("OpenCode was not installed. See https://opencode.ai/docs for other ways to install it.");
  }

  note(`\n${pick.name} on ${svc.name}. ${costOf(pick)}.`);
  note(`Your code: ${codeGoes(pick, svc)}.${svc.local ? "" : " Do not use it on private or work code without permission."}`);
  if (svc.id === "nvidia") note("NVIDIA's terms allow testing and evaluation only, not production work.");
  if (pick.model.endsWith(":free")) note("A coding assistant can use all 50 requests in one sitting. Buying $10 of OpenRouter credit raises that to 1,000 a day.");
  if (svc.local) note("In Ollama's settings, set the context length to 64k or more. Otherwise it forgets earlier parts of your project.");
  if (!existsSync(join(process.cwd(), ".git"))) note("This folder is not a git project, so changes are harder to undo. Run git init first if you want that.");
  note();
  save({ ...config, coding: pick.id });

  const env = { ...process.env, ...runEnv(conn), OPENCODE_CONFIG_CONTENT: JSON.stringify(sessionConfig(pick, conn, { interactive: !rest.length })) };
  return runProgram("opencode", rest, env);
}
