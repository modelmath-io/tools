import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chat, listModels } from "../src/api.js";
import { CLI_TOOLS, guideFor, openCodeConfig, runEnv } from "../src/connect.js";
import { launchPlan } from "../src/process.js";
import { checkModel, connection, getService } from "../src/services.js";
import { load, save } from "../src/store.js";
import { clean, findSecret } from "../src/util.js";
import { modelsOf, SERVICES } from "../data/free-data.js";
import { sessionConfig } from "../src/code.js";
import { CODING_MODELS, sessionCost, TEST } from "../data/coding-models.js";
import { render, renderCoding, renderKeys } from "../scripts/build-list.js";

const BIN = fileURLToPath(new URL("../bin/modelmath.js", import.meta.url));
const KEY = "test-key-0123456789";
let server, base, home, handler, seen;

before(async () => {
  server = createServer(async (req, res) => {
    let body = ""; for await (const c of req) body += c;
    seen.push({ url: req.url, auth: req.headers.authorization, body: body && JSON.parse(body) });
    handler(req, res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.closeAllConnections(); server.close(); });
beforeEach(() => { home = mkdtempSync(join(tmpdir(), "mm-")); seen = []; });

const sse = (...events) => (_, res) => { res.writeHead(200, { "Content-Type": "text/event-stream" }); for (const e of events) res.write(e); res.end(); };
const say = (t, finish = null) => `data: ${JSON.stringify({ choices: [{ delta: { content: t }, finish_reason: finish }] })}\n\n`;
const fail = (status, body) => (_, res) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
const conn = (id = "groq") => ({ svc: getService(id), key: KEY, base, model: getService(id).model });
const collect = async (c, opts) => { let s = ""; for await (const p of chat(c, [{ role: "user", content: "hi" }], opts)) s += p; return s; };
const cli = (args, { input = "", env = {}, cwd = home } = {}) => new Promise((resolve) => {
  const p = spawn(process.execPath, [BIN, ...args], { cwd, env: { ...process.env, MODELMATH_HOME: join(home, "cfg"), ...env } });
  let out = "", err = ""; p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
  p.stdin.on("error", () => {}); p.stdin.end(input); p.on("close", (code) => resolve({ code, out, err }));
});
const env = () => ({ MODELMATH_HOME: join(home, "cfg") });

test("reads a streamed answer, even when it is split in the middle of a letter", async () => {
  const bytes = Buffer.from(": PROCESSING\n\n" + say("Olá ") + say("mundo", "stop") + "data: [DONE]\n\n");
  handler = (_, res) => { res.writeHead(200, { "Content-Type": "text/event-stream" }); const cut = bytes.indexOf(0xc3) + 1; res.write(bytes.subarray(0, cut)); setTimeout(() => res.end(bytes.subarray(cut)), 20); };
  assert.equal(await collect(conn()), "Olá mundo");
  assert.equal(seen[0].auth, `Bearer ${KEY}`);
  assert.equal(seen[0].body.model, getService("groq").model);
});

test("reads a plain JSON answer too", async () => {
  handler = fail(200, { choices: [{ message: { content: "hello" }, finish_reason: "stop" }] });
  assert.equal(await collect(conn()), "hello");
});

test("an answer that breaks off, or an error in the middle, is reported", async () => {
  handler = sse(say("half"));
  await assert.rejects(collect(conn()), /ended before the answer was complete/);
  handler = sse(say("half"), `data: ${JSON.stringify({ error: { code: 429, message: "slow down" } })}\n\n`);
  await assert.rejects(collect(conn()), /free limit/);
});

test("explains each kind of failure and never repeats the key", async () => {
  const cases = [[401, /did not accept your key/], [402, /wants payment/], [403, /refused/], [404, /does not offer/], [413, /too much text/], [429, /100 requests a day/], [500, /having trouble/], [418, /error 418/]];
  for (const [status, expected] of cases) {
    handler = fail(status, { error: { message: `bad key ${KEY}\x1b[2J` } });
    await assert.rejects(collect(conn()), (e) => { assert.match(e.message, expected); assert.ok(!e.message.includes(KEY)); assert.ok(!e.message.includes("\x1b")); return true; });
  }
  handler = fail(400, [{ error: { message: "API key not valid." } }]); // Google's shape
  await assert.rejects(collect(conn("google")), (e) => e.kind === "key");
});

test("does not follow a redirect, so the key stays with the chosen service", async () => {
  handler = (req, res) => { if (req.url === "/stolen") return res.end("{}"); res.writeHead(307, { Location: `${base}/stolen` }); res.end(); };
  await assert.rejects(collect(conn()), /Could not reach/);
  assert.equal(seen.length, 1);
});

test("gives up on a silent service", async () => {
  handler = () => {};
  await assert.rejects(collect(conn(), { timeoutMs: 80 }), /did not answer/);
});

test("lists only free OpenRouter models", async () => {
  handler = fail(200, { data: [{ id: "a/paid" }, { id: "b/x:free" }, { id: "openrouter/free" }] });
  assert.deepEqual(await listModels(conn("openrouter")), ["b/x:free", "openrouter/free"]);
});

test("private work comes first, and every option says where the text goes", async () => {
  assert.ok(SERVICES[0].local);
  for (const s of SERVICES) assert.ok(s.data, s.id);
  const { out } = await cli(["list"]);
  assert.ok(out.startsWith("ollama")); assert.match(out, /Stays on your computer/); assert.match(out, /Gemini.*not an open model/);
});

test("refuses paid, cloud and malformed models", () => {
  assert.throws(() => checkModel(getService("openrouter"), "openai/gpt-oss-120b"), /can cost money/);
  assert.throws(() => checkModel(getService("ollama"), "gpt-oss:120b-cloud"), /not on your computer/);
  assert.throws(() => checkModel(getService("groq"), "x; rm -rf ~"), /not a valid/);
  for (const s of SERVICES) for (const m of modelsOf(s)) assert.equal(checkModel(s, m.id), m.id);
});

test("settings are private to the person and survive a round trip", { skip: process.platform === "win32" }, () => {
  save({ current: "groq", services: { groq: { key: KEY } } }, env());
  assert.equal(statSync(join(home, "cfg", "config.json")).mode & 0o777, 0o600);
  assert.equal(statSync(join(home, "cfg")).mode & 0o777, 0o700);
  assert.equal(load(env()).services.groq.key, KEY);
});

test("every service and tool gives a guide, and no guide shows the key", () => {
  for (const s of SERVICES) {
    const c = connection(s, { services: { [s.id]: { key: KEY, account: "0123456789abcdef0123456789abcdef" } } }, { env: {} });
    for (const t of CLI_TOOLS) for (const os of ["mac", "linux", "windows"]) {
      const g = guideFor(t.id, c, os), text = JSON.stringify(g);
      assert.ok(g.unavailable || (g.steps.length && g.blocks.length), `${s.id}/${t.id}`);
      assert.ok(!text.includes(KEY) && !/undefined|\{account_id\}|YOUR_ACCOUNT_ID/.test(text), `${s.id}/${t.id}`);
    }
    assert.ok(!JSON.stringify(openCodeConfig(c)).includes(KEY));
    assert.equal(runEnv(c).OPENAI_API_KEY, s.local ? "ollama" : KEY);
  }
});

test("coding models: each has evidence, and only the marked ones can cost money", () => {
  assert.ok(TEST.sources.every(([, u]) => u.startsWith("https://")));
  for (const m of CODING_MODELS) {
    const svc = getService(m.service);
    assert.ok(m.score > 0 && m.source.startsWith("https://"), m.id);
    if (m.cap) { assert.ok(m.cap.prompt > 0 && m.cap.completion > 0); assert.throws(() => checkModel(svc, m.model), /can cost money/); }
    else assert.equal(checkModel(svc, m.model), m.model);
    const c = sessionConfig(m, { ...conn(m.service), svc, model: m.model }), text = JSON.stringify(c);
    assert.ok(!text.includes(KEY), m.id);
    assert.equal(c.small_model, c.model);
    assert.deepEqual(c.provider.modelmath.models[m.model].options?.provider?.max_price, m.cap);
  }
  assert.equal(sessionCost(CODING_MODELS.find((m) => m.id === "deepseek")), "$0.33");
});

test("the command: a paid coding model never starts without agreement", async () => {
  save({ current: "openrouter", services: { openrouter: { key: KEY } } }, env());
  assert.match((await cli(["ask", "hi", "-m", "deepseek/deepseek-v4.1-flash-1214"])).err, /can cost money/);
  const { code: exit, out } = await cli(["code", "--list"]);
  assert.equal(exit, 0); assert.match(out, /Paid by you, at most/);
  assert.match((await cli(["code"])).err, /Name a model/);
});

test("spots keys and removes terminal control codes", () => {
  assert.equal(findSecret("AKIA" + "ABCDEFGHIJKLMNOP"), "an AWS access key");
  assert.equal(findSecret("-----BEGIN RSA PRIVATE" + " KEY-----"), "a private key");
  assert.equal(findSecret("a normal sentence about risk-management"), null);
  assert.equal(clean("a\x1b]0;x\x07b\tc\nd\u202e"), "a]0;xb\tc\nd");
});

test("Windows .cmd programs are quoted, and unsafe words are refused", () => {
  const o = { platform: "win32", env: { PATH: "C:\\bin", PATHEXT: ".EXE;.CMD" }, exists: (f) => f.endsWith("tool.CMD") };
  const p = launchPlan("tool", ["a & calc", "b"], o);
  assert.equal(p.cmd, "cmd.exe");
  assert.match(p.args.at(-1), /"a & calc" "b""$/);
  assert.throws(() => launchPlan("tool", ['x" & calc'], o), /cannot contain/);
});

test("the command: help, unknown words, missing setup and keys on the command line", async () => {
  assert.match((await cli(["help"])).out, /modelmath setup/);
  assert.equal((await cli(["nonsense"])).code, 1);
  assert.match((await cli(["ask", "hi"])).err, /Nothing is set up yet/);
  const r = await cli(["setup", "groq", `--key=${KEY}`]);
  assert.equal(r.code, 1); assert.match(r.err, /history/); assert.ok(!r.err.includes(KEY));
  assert.match((await cli(["setup", "groq"])).err, /--key-stdin/);
  assert.ok(!existsSync(join(home, "cfg")));
});

test("the command: use, status, run and forget", async () => {
  save({ current: "groq", services: { groq: { key: KEY } } }, env());
  assert.match((await cli(["use", "nvidia"])).err, /not set up yet/);
  const used = await cli(["use", "groq", "openai/gpt-oss-20b"]);
  assert.equal(used.code, 0); assert.match(used.err, /Now using openai\/gpt-oss-20b/);
  const st = await cli(["status"]);
  assert.match(st.out, /\* groq/); assert.ok(!st.out.includes(KEY));
  const run = await cli(["run", "--", process.execPath, "-e", "console.log(process.env.AI_MODEL, process.env.OPENAI_API_KEY.length); process.exit(3)"]);
  assert.equal(run.out.trim(), `openai/gpt-oss-20b ${KEY.length}`); assert.equal(run.code, 3);
  await cli(["connect", "opencode", "--write"]);
  assert.ok(!readFileSync(join(home, "opencode.json"), "utf8").includes(KEY));
  assert.match((await cli(["connect", "opencode", "--write"])).err, /already an opencode.json/);
  await cli(["forget", "groq"]);
  assert.ok(!readFileSync(join(home, "cfg", "config.json"), "utf8").includes(KEY));
});

test("the command: a key inside a file is not sent", async () => {
  save({ current: "groq", services: { groq: { key: KEY } } }, env());
  writeFileSync(join(home, "a.txt"), "token gsk_" + "a".repeat(30));
  const r = await cli(["summarize", "a.txt"]);
  assert.equal(r.code, 1); assert.match(r.err, /Not sent/);
});

test("the list of services matches the data", () => {
  assert.equal(readFileSync(new URL("../docs/OPTIONS.md", import.meta.url), "utf8").replace(/\r\n/g, "\n"), render());
  assert.equal(readFileSync(new URL("../docs/CODING.md", import.meta.url), "utf8").replace(/\r\n/g, "\n"), renderCoding());
  assert.equal(readFileSync(new URL("../docs/KEYS.md", import.meta.url), "utf8").replace(/\r\n/g, "\n"), renderKeys());
});
