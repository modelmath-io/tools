# Private AI and open models: your options

Only a model on your own computer keeps your text with you. Each hosted service receives what you send. All of them cost nothing to start.

This page is made from [data/free-data.js](../data/free-data.js) by `npm run docs`. Do not edit it by hand.

| Where it runs | Where your text goes | Good for | Limit | Checked |
| --- | --- | --- | --- | --- |
| [Your own computer](#ollama) | Stays on your computer | Private work, offline use and no daily limit | No request limit | 2026-12-29 |
| [NVIDIA](#nvidia) | Goes to NVIDIA, which may use it to improve its products | Trying large open models, including NVIDIA's own Nemotron | Trial limits, not published | 2026-12-29 |
| [OpenRouter](#openrouter) | Goes to OpenRouter and a model company. Some may train on it | One key for many companies' free models | 50 requests a day | 2026-12-29 |
| [Google](#google) | Goes to Google, which uses it to improve its products | Strong general answers and long documents | Shown in your account | 2026-12-29 |
| [Groq](#groq) | Goes to Groq. Not kept by default | Quick everyday questions with fast replies | 100 requests a day | 2026-12-29 |
| [Cloudflare](#cloudflare) | Goes to Cloudflare. Not used for training | Adding AI to a small website or app | 10,000 neurons a day | 2026-12-29 |

<a id="ollama"></a>

## Your own computer (Ollama)

- **Your text:** Stays on your computer
- **Limit:** No request limit. Speed depends on your computer. The suggested model is a 4.6 to 7.5 GB download.
- **Card:** No account needed
- **Sign-up:** Install one free app.
- **Privacy:** Ollama says it does not see your prompts when a model runs on your computer. Avoid model names ending in cloud, which run on Ollama's servers.
- **Use for:** Anything the model's own license allows.
- **Models to start with:** `gemma4:e2b` (open model)
- **Set up:** `modelmath setup ollama`, with [step-by-step help](KEYS.md#ollama)
- **Sources, checked 2026-12-29:** [Quickstart](https://docs.ollama.com/quickstart), [Privacy FAQ](https://docs.ollama.com/faq), [Model sizes](https://ollama.com/library/gemma4/tags)

<a id="nvidia"></a>

## NVIDIA (build.nvidia.com)

- **Your text:** Goes to NVIDIA, which may use it to improve its products
- **Limit:** Trial limits, not published. Users report about 40 requests a minute. NVIDIA can change or end access at any time.
- **Card:** No card, according to users
- **Sign-up:** Free NVIDIA Developer account, plus a phone check. Not offered in every country.
- **Privacy:** NVIDIA's trial terms let it use your prompts to improve its products. They also forbid confidential and personal information.
- **Use for:** Testing and evaluation only. Not for production or real customers.
- **Models to start with:** `nvidia/nemotron-3-ultra-550b-a55b` (open model), `nvidia/nemotron-3.5-lightning-30b-a3b` (open model)
- **Set up:** `modelmath setup nvidia`, with [step-by-step help](KEYS.md#nvidia)
- **Sources, checked 2026-12-29:** [Model page](https://build.nvidia.com/nvidia/nemotron-3-ultra-550b-a55b), [Trial terms](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf), [NVIDIA FAQ](https://forums.developer.nvidia.com/t/nvidia-nim-faq/300317), [Reported limits](https://mvalentsev.github.io/awesome-free-ai-coding/providers/nvidia-nim/)

<a id="openrouter"></a>

## OpenRouter (Free models router)

- **Your text:** Goes to OpenRouter and a model company. Some may train on it
- **Limit:** 50 requests a day. Also 20 a minute. Failed requests count too. Buying $10 of credit raises the daily limit to 1,000.
- **Card:** No card, according to users
- **Sign-up:** Email, Google or GitHub account.
- **Privacy:** OpenRouter does not store prompts by default, but some of the companies behind the free models may train on them. You can block those in your privacy settings.
- **Use for:** Personal use and trying models. A different free model may answer each time.
- **Models to start with:** `openrouter/free` (open model)
- **Set up:** `modelmath setup openrouter`, with [step-by-step help](KEYS.md#openrouter)
- **Sources, checked 2026-12-29:** [Pricing](https://openrouter.ai/pricing), [Free router](https://openrouter.ai/docs/guides/routing/routers/free-router), [Privacy](https://openrouter.ai/docs/guides/privacy)

<a id="google"></a>

## Google (AI Studio (Gemini API))

- **Your text:** Goes to Google, which uses it to improve its products
- **Limit:** Shown in your account. Google no longer publishes one table. See your own limit at aistudio.google.com/rate-limit.
- **Card:** No card, according to users
- **Sign-up:** Google account.
- **Privacy:** Google says free-tier content is used to improve its products. Do not send anything private.
- **Use for:** Personal projects and prototypes.
- **Models to start with:** `gemini-3.8-flash` (not an open model)
- **Set up:** `modelmath setup google`, with [step-by-step help](KEYS.md#google)
- **Sources, checked 2026-12-29:** [Pricing and data use](https://aistudio.google.com/docs/pricing), [Connection details](https://ai.google.dev/gemini-api/docs/openai)

<a id="groq"></a>

## Groq (GroqCloud)

- **Your text:** Goes to Groq. Not kept by default
- **Limit:** 100 requests a day. Per model, with 10 requests and 8,000 tokens a minute. Too small for coding agents.
- **Card:** No card, according to users
- **Sign-up:** Email, Google or GitHub account.
- **Privacy:** Groq says it does not keep prompts by default. It may log them for up to 30 days to protect reliability.
- **Use for:** Personal use, small tools and prototypes.
- **Models to start with:** `openai/gpt-oss-120b` (open model)
- **Set up:** `modelmath setup groq`, with [step-by-step help](KEYS.md#groq)
- **Sources, checked 2026-12-29:** [Limits](https://console.groq.com/docs/rate-limits), [Data use](https://console.groq.com/docs/your-data)

<a id="cloudflare"></a>

## Cloudflare (Workers AI)

- **Your text:** Goes to Cloudflare. Not used for training
- **Limit:** 10,000 neurons a day. About 360 short chats a day with Gemma 4 26B. Past the limit, requests fail instead of costing money on the free plan.
- **Card:** No card, according to users
- **Sign-up:** Free Cloudflare account. You also need your Account ID.
- **Privacy:** Cloudflare says Workers AI does not use your prompts to train models or keep them after answering.
- **Use for:** Small apps and prototypes within the daily allowance.
- **Models to start with:** `@cf/google/gemma-4-26b-a4b-it` (open model)
- **Set up:** `modelmath setup cloudflare`, with [step-by-step help](KEYS.md#cloudflare)
- **Sources, checked 2026-12-29:** [Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [Get a token](https://developers.cloudflare.com/workers-ai/get-started/rest-api/), [Connection details](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/), [Data use](https://developers.cloudflare.com/workers-ai/platform/privacy/)

## Often listed as free, but not any more

- [GitHub Models](https://docs.github.com/en/github-models/use-github-models/prototyping-with-ai-models): Shut down on July 30, 2026.
- [Mistral API](https://docs.mistral.ai/admin/user-management-finops/tier): Free accounts cannot make API calls without credit.
- [Hugging Face Inference Providers](https://huggingface.co/docs/inference-providers/pricing): Free accounts must buy credit first.
- [Cerebras](https://inference-docs.cerebras.ai/support/rate-limits): The $5 trial needs a payment method and ends after 30 days.
