# Open models for coding

This page is made from [data/coding-models.js](../data/coding-models.js) by `npm run docs`. Do not edit it by hand.

| Command | Model | Terminal-Bench 4.1 | Runs on | Cost | Where your code goes |
| --- | --- | --- | --- | --- | --- |
| `modelmath code kimi` | [Kimi K3.1 Pro](https://build.nvidia.com/moonshotai/kimi-k3_1-pro), Moonshot AI | 69.2% | NVIDIA | No cost, for testing only | Goes to NVIDIA, which may use it to improve its products |
| `modelmath code glm` | [GLM-5.3](https://openrouter.ai/z-ai/glm-5.3:free), Z.ai | 40.9% | OpenRouter | No cost, 50 requests a day | Goes to OpenRouter and a model company. Some may train on it |
| `modelmath code glm-flash` | [GLM-5.3-Flash](https://build.nvidia.com/z-ai/glm-5-3-flash), Z.ai | 32.8% | NVIDIA | No cost, for testing only | Goes to NVIDIA, which may use it to improve its products |
| `modelmath code qwen` | [Qwen4 35B](https://ollama.com/library/qwen4/tags), Alibaba | 21.7% | Your own computer, about 48 GB of memory | No cost | Stays on your computer |
| `modelmath code deepseek` | [DeepSeek V4.1 Flash](https://openrouter.ai/deepseek/deepseek-v4.1-flash-1214), DeepSeek | 55.6% | OpenRouter | Paid by you, at most $0.15 in and $0.60 out per million tokens | Goes to OpenRouter and a company that it lists as not collecting data |
| `modelmath code kimi-paid` | [Kimi K3.1 Pro](https://openrouter.ai/moonshotai/kimi-k3.1-pro), Moonshot AI | 69.2% | OpenRouter | Paid by you, at most $2.00 in and $10.00 out per million tokens | Goes to OpenRouter and a company that it lists as not collecting data |

## Where the scores come from

66 hard terminal and coding tasks. A task counts only if every one of its checks passes. The scores are Artificial Analysis's runs, with each model at its highest thinking setting. The coding assistant that `modelmath code` starts is not the one used in the test, so your results will differ.

[Scores](https://llmleaderboard.com/benchmarks/terminal-bench), [How it is run](https://artificialanalysis.ai/evaluations/terminalbench-4-1), [The test](https://www.tbench.ai/news/terminal-bench-4-1). Checked 2026-12-29.

A model is listed only if it has a score on this one test, so the numbers can be compared. NVIDIA's own Nemotron 3 Ultra is not listed because we did not find a score for it there. You can still use it with `modelmath connect opencode -s nvidia`.
