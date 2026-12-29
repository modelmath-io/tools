import { createInterface } from "node:readline";
import { UserError } from "./util.js";

const stopped = () => new UserError("Stopped. Nothing was changed.", { code: 130, kind: "cancel" });

export function question(text, { input = process.stdin, output = process.stderr } = {}) {
  return new Promise((resolve, reject) => {
    const rl = createInterface({ input, output });
    let answered = false;
    rl.on("SIGINT", () => rl.close());
    rl.on("close", () => { if (!answered) { output.write("\n"); reject(stopped()); } });
    rl.question(text, (a) => { answered = true; rl.close(); resolve(a.trim()); });
  });
}

/** Reads a key without showing it. Only the number of characters is confirmed afterwards. */
export function hidden(text, { input = process.stdin, output = process.stderr } = {}) {
  return new Promise((resolve, reject) => {
    let value = "";
    output.write(text);
    input.setRawMode(true); input.setEncoding("utf8"); input.resume();
    const end = (fn) => { input.off("data", onData); input.setRawMode(false); input.pause(); output.write("\n"); fn(); };
    const onData = (chunk) => {
      for (const ch of chunk.replace(/\x1b\[20[01]~/g, "").replace(/\x1b\[[0-9;]*[A-Za-z]/g, "")) {
        if (ch === "\r" || ch === "\n") return end(() => resolve(value.trim()));
        if (ch === "\x03" || ch === "\x04") return end(() => reject(stopped()));
        if (ch === "\x7f" || ch === "\b") value = value.slice(0, -1);
        else if (ch >= " ") value += ch;
      }
    };
    input.on("data", onData);
  });
}

export async function readAll(input = process.stdin) {
  let s = "";
  input.setEncoding("utf8");
  for await (const c of input) s += c;
  return s;
}
