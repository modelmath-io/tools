import { SERVICES, modelsOf, baseUrl } from "../data/free-data.js";
import { UserError } from "./util.js";

export function getService(id, services = SERVICES) {
  const s = services.find((x) => x.id === id);
  if (!s) throw new UserError(`There is no service called "${id}". Choose from: ${services.map((x) => x.id).join(", ")}.`);
  return s.local ? { ...s, name: "Ollama" } : s; // the site calls it "Your own computer", which reads badly mid-sentence
}

/** Stops a typo or a copied name from choosing a model that costs money or leaves the computer. */
export function checkModel(svc, model, { paid = false } = {}) {
  if (!/^[@A-Za-z0-9][\w.:/@-]{0,199}$/.test(model)) throw new UserError(`"${model}" is not a valid model name.`);
  if (svc.id === "openrouter" && !paid && model !== "openrouter/free" && !model.endsWith(":free"))
    throw new UserError(`"${model}" can cost money on OpenRouter. Use openrouter/free, or a name that ends in :free. For paid coding models with a price limit, see: modelmath code --list`);
  if (svc.local && /cloud$/i.test(model))
    throw new UserError(`"${model}" runs on Ollama's servers, not on your computer. Choose a model without "cloud" at the end.`);
  return model;
}

/** The sign-up steps, without those that this command takes care of. */
export const setupSteps = (svc) => svc.steps.filter((s) => !/box in step|^Use the model name/.test(s));

export const isAccount = (s) => /^[0-9a-f]{32}$/i.test(String(s ?? "").trim());

/** Everything needed to call a service: address, key and model. Throws with the next step when something is missing. */
export function connection(svc, saved, { model, paid, env = process.env } = {}) {
  const mine = saved.services?.[svc.id] ?? {};
  const prefix = `MODELMATH_${svc.id.toUpperCase()}`;
  const key = svc.local ? "ollama" : (env[`${prefix}_KEY`] || mine.key);
  const account = env[`${prefix}_ACCOUNT`] || mine.account;
  if (!key) throw new UserError(`${svc.name} is not set up yet. Run: modelmath setup ${svc.id}`);
  if (svc.needsAccount && !isAccount(account)) throw new UserError(`${svc.name} needs your Account ID. Run: modelmath setup ${svc.id}`);
  return { svc, key, account, base: baseUrl(svc, account), model: checkModel(svc, model || mine.model || modelsOf(svc)[0].id, { paid }) };
}
