// A small chat app that runs on your own computer, or on a hosted service.
// Start it with:  modelmath run -- node server.js
// The key stays in this server. The web page never sees it.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const { AI_URL, AI_KEY, AI_MODEL, PORT = "3000" } = process.env;
if (!AI_URL || !AI_KEY || !AI_MODEL) { console.error("Start this with: modelmath run -- node server.js"); process.exit(1); }

const page = readFileSync(new URL("./index.html", import.meta.url));
const local = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

const server = createServer(async (req, res) => {
  const reply = (status, body) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
  // Other websites open in your browser must not be able to use your AI.
  const origin = req.headers.origin;
  if (!local.has(req.headers.host) || (origin && !local.has(origin.replace("http://", "")))) return reply(403, { error: "Open this app at http://localhost:" + PORT });
  if (req.method === "GET" && req.url === "/") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(page); }
  if (req.method !== "POST" || req.url !== "/chat") return reply(404, { error: "Not found" });
  if (!req.headers["content-type"]?.startsWith("application/json")) return reply(415, { error: "Send JSON" });
  try {
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > 100_000) return reply(413, { error: "That is too long." }); }
    const { messages } = JSON.parse(body);
    const r = await fetch(AI_URL, {
      method: "POST", headers: { Authorization: `Bearer ${AI_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: AI_MODEL, messages }), signal: AbortSignal.timeout(120_000),
    });
    if (!r.ok) return reply(502, { error: r.status === 429 ? "You have reached the service's limit. Wait a little and try again." : `The AI service returned error ${r.status}.` });
    reply(200, { text: (await r.json()).choices?.[0]?.message?.content || "(empty answer)" });
  } catch { if (!res.headersSent) reply(502, { error: "The AI service could not be reached." }); }
});

// Only this computer can connect. Do not change this without adding sign-in and limits.
server.listen(Number(PORT), "127.0.0.1", () => console.log(`Open http://localhost:${PORT} (using ${AI_MODEL})`));
