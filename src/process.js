import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { delimiter, extname, join } from "node:path";
import { UserError } from "./util.js";

/** The full path of a program on the PATH, or null. */
export function findProgram(cmd, { platform = process.platform, env = process.env, exists = existsSync } = {}) {
  const exts = platform === "win32" && !extname(cmd) ? (env.PATHEXT || ".EXE;.CMD;.BAT").split(";").filter(Boolean) : [""];
  const dirs = /[\\/]/.test(cmd) ? [""] : (env.PATH || env.Path || "").split(delimiter).filter(Boolean);
  return dirs.flatMap((d) => exts.map((e) => (d ? join(d, cmd + e) : cmd + e))).find((f) => exists(f)) ?? null;
}

/** Windows starts .cmd files (npm tools) through cmd.exe, which needs careful quoting. Everything else runs directly, with no shell. */
export function launchPlan(cmd, args, { platform = process.platform, env = process.env, exists = existsSync } = {}) {
  if (platform !== "win32") return { cmd, args, options: {} };
  const found = findProgram(cmd, { platform, env, exists });
  if (!found || !/\.(cmd|bat)$/i.test(found)) return { cmd: found ?? cmd, args, options: {} };
  if ([found, ...args].some((a) => /["%\r\n]/.test(a))) throw new UserError(`On Windows, the words after ${cmd} cannot contain " or %.`);
  const line = [found, ...args].map((a) => `"${a}"`).join(" ");
  return { cmd: env.ComSpec || "cmd.exe", args: ["/d", "/s", "/v:off", "/c", `"${line}"`], options: { windowsVerbatimArguments: true } };
}

export function runProgram(cmd, args, env) {
  const p = launchPlan(cmd, args, { env });
  return new Promise((resolve, reject) => {
    const child = spawn(p.cmd, p.args, { stdio: "inherit", env, ...p.options });
    const ignore = () => {}; // Ctrl+C goes to the program, which decides what to do with it.
    process.on("SIGINT", ignore);
    child.on("error", (e) => { process.off("SIGINT", ignore); reject(new UserError(e.code === "ENOENT" ? `"${cmd}" is not installed, or is not on your PATH.` : `Could not start "${cmd}": ${e.message}`)); });
    child.on("exit", (code, signal) => { process.off("SIGINT", ignore); resolve(code ?? (signal ? 1 : 0)); });
  });
}

export function git(args) {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.error?.code === "ENOENT") throw new UserError("Git is not installed.");
  if (r.status !== 0) throw new UserError(r.stderr?.trim() || "Git could not read the changes here.");
  return r.stdout;
}

export function copyText(text, platform = process.platform) {
  const tools = platform === "darwin" ? [["pbcopy", []]] : platform === "win32" ? [["clip", []]] : [["wl-copy", []], ["xclip", ["-selection", "clipboard"]], ["xsel", ["-ib"]]];
  return tools.some(([c, a]) => spawnSync(c, a, { input: text, stdio: ["pipe", "ignore", "ignore"], timeout: 5000 }).status === 0);
}
