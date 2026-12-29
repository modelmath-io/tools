// Settings live in one file on this computer, readable only by the person's own account. Nothing here goes over the network.
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { UserError } from "./util.js";

export function configDir(env = process.env, platform = process.platform) {
  if (env.MODELMATH_HOME) return env.MODELMATH_HOME;
  if (platform === "win32" && env.APPDATA) return join(env.APPDATA, "modelmath");
  return join(env.XDG_CONFIG_HOME || join(homedir(), ".config"), "modelmath");
}
export const configFile = (env) => join(configDir(env), "config.json");

export function load(env) {
  const file = configFile(env);
  if (!existsSync(file)) return { current: null, services: {} };
  try {
    const c = JSON.parse(readFileSync(file, "utf8"));
    if (!c || typeof c !== "object" || Array.isArray(c)) throw new Error("not an object");
    return { ...c, current: c.current ?? null, services: c.services ?? {} };
  } catch {
    throw new UserError(`Your settings file could not be read: ${file}\nFix it, or delete it and run: modelmath setup`);
  }
}

export function save(config, env) {
  const dir = configDir(env), file = configFile(env), tmp = `${file}.${process.pid}.tmp`;
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  try {
    writeFileSync(tmp, JSON.stringify(config, null, 2) + "\n", { mode: 0o600, flag: "wx" });
    chmodSync(tmp, 0o600);
    renameSync(tmp, file);
  } finally { rmSync(tmp, { force: true }); }
}
