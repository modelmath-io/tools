// Open-weight models recommended for coding, and the evidence for each.
// To qualify, a model needs a published score on the same independent test as the others, a place to run it that data/free-data.js
// covers, and tool use. Payment never affects this list. Open every source again before you change a `checked` date.

export const TEST = {
  name: "Terminal-Bench 4.1",
  about: "66 hard terminal and coding tasks. A task counts only if every one of its checks passes. The scores are Artificial Analysis's runs, with each model at its highest thinking setting.",
  checked: "2026-12-29",
  sources: [["Scores", "https://llmleaderboard.com/benchmarks/terminal-bench"], ["How it is run", "https://artificialanalysis.ai/evaluations/terminalbench-4-1"], ["The test", "https://www.tbench.ai/news/terminal-bench-4-1"]],
};

// `cap` is the most a paid model may cost, in US dollars per million tokens. Every request carries it, and OpenRouter
// refuses the request rather than go above it. It is the model maker's own price, so many companies can serve it for less.
export const CODING_MODELS = [
  { id: "kimi", name: "Kimi K3.1 Pro", by: "Moonshot AI", score: 69.2, service: "nvidia", model: "moonshotai/kimi-k3.1-pro", cost: "No cost, for testing only", effort: "high", reasoningField: "reasoning_content",
    source: "https://build.nvidia.com/moonshotai/kimi-k3_1-pro" },
  { id: "glm", name: "GLM-5.3", by: "Z.ai", score: 40.9, service: "openrouter", model: "z-ai/glm-5.3:free", cost: "No cost, 50 requests a day", effort: "high", reasoningField: "reasoning_content",
    source: "https://openrouter.ai/z-ai/glm-5.3:free" },
  { id: "glm-flash", name: "GLM-5.3-Flash", by: "Z.ai", score: 32.8, service: "nvidia", model: "z-ai/glm-5.3-flash", cost: "No cost, for testing only", effort: "high", reasoningField: "reasoning_content",
    source: "https://build.nvidia.com/z-ai/glm-5-3-flash" },
  { id: "qwen", name: "Qwen4 35B", by: "Alibaba", score: 21.7, service: "ollama", model: "qwen4:35b-a3b", cost: "No cost", memoryGB: 48, downloadGB: 37,
    source: "https://ollama.com/library/qwen4/tags" },
  { id: "deepseek", name: "DeepSeek V4.1 Flash", by: "DeepSeek", score: 55.6, service: "openrouter", model: "deepseek/deepseek-v4.1-flash-1214", cap: { prompt: 0.15, completion: 0.6 }, effort: "high",
    source: "https://openrouter.ai/deepseek/deepseek-v4.1-flash-1214" },
  { id: "kimi-paid", name: "Kimi K3.1 Pro", by: "Moonshot AI", score: 69.2, service: "openrouter", model: "moonshotai/kimi-k3.1-pro", cap: { prompt: 2, completion: 10 }, effort: "high",
    source: "https://openrouter.ai/moonshotai/kimi-k3.1-pro" },
];

const usd = (n) => `$${n < 0.1 ? n.toFixed(3) : n.toFixed(2)}`;
export const costOf = (m) => (m.cap ? `Paid by you, at most ${usd(m.cap.prompt)} in and ${usd(m.cap.completion)} out per million tokens` : m.cost);
/** The most that a long session can cost: 2 million tokens read and 50,000 written. */
export const sessionCost = (m) => usd(2 * m.cap.prompt + 0.05 * m.cap.completion);
/** Where the code goes. Paid requests also ask OpenRouter for companies that it lists as not collecting data. */
export const codeGoes = (m, service) => (m.cap ? "Goes to OpenRouter and a company that it lists as not collecting data" : service.data);
