# How to get a key

This page is made from [data/free-data.js](../data/free-data.js) by `npm run docs`. Do not edit it by hand.

A key is like a password that lets this tool use your account with a hosted service. You get your own from the service's website. **You need one only for a hosted service.** Models on your own computer need no key.

| Service | Get a key | Sign-up |
| --- | --- | --- |
| [NVIDIA](#nvidia) | [Open the page](https://build.nvidia.com/nvidia/nemotron-3-ultra-550b-a55b) | Free NVIDIA Developer account, plus a phone check. Not offered in every country. |
| [OpenRouter](#openrouter) | [Open the page](https://openrouter.ai/keys) | Email, Google or GitHub account. |
| [Google](#google) | [Open the page](https://aistudio.google.com/apikey) | Google account. |
| [Groq](#groq) | [Open the page](https://console.groq.com/keys) | Email, Google or GitHub account. |
| [Cloudflare](#cloudflare) | [Open the page](https://dash.cloudflare.com/?to=/:account/ai/workers-ai) | Free Cloudflare account. You also need your Account ID. |

<a id="nvidia"></a>

## NVIDIA

1. Sign in or create a free account at build.nvidia.com.
2. Verify your phone number when asked.
3. Open the model page and check that it says "Free Endpoint: Available".
4. Choose Get API Key and copy the key. It starts with nvapi-.
5. Run `modelmath setup nvidia` and paste the key when asked. It stays hidden while you paste.

**[Open the NVIDIA page](https://build.nvidia.com/nvidia/nemotron-3-ultra-550b-a55b)**

Your text: Goes to NVIDIA, which may use it to improve its products. Checked 2026-12-29.

<a id="openrouter"></a>

## OpenRouter

1. Create an account at openrouter.ai.
2. Open Settings, then Privacy, and choose whether providers may train on your prompts.
3. Open Keys and create a key. It starts with sk-or-.
4. Run `modelmath setup openrouter` and paste the key when asked. It stays hidden while you paste.

**[Open the OpenRouter page](https://openrouter.ai/keys)**

Your text: Goes to OpenRouter and a model company. Some may train on it. Checked 2026-12-29.

<a id="google"></a>

## Google

1. Sign in at aistudio.google.com with a Google account.
2. Choose Get API key, then create a key.
3. Leave billing off so you stay on the free tier.
4. Run `modelmath setup google` and paste the key when asked. It stays hidden while you paste.

**[Open the Google page](https://aistudio.google.com/apikey)**

Your text: Goes to Google, which uses it to improve its products. Checked 2026-12-29.

<a id="groq"></a>

## Groq

1. Create an account at console.groq.com.
2. Open API Keys and create a key. It starts with gsk_.
3. Run `modelmath setup groq` and paste the key when asked. It stays hidden while you paste.

**[Open the Groq page](https://console.groq.com/keys)**

Your text: Goes to Groq. Not kept by default. Checked 2026-12-29.

<a id="cloudflare"></a>

## Cloudflare

1. Sign in to the Cloudflare dashboard and open Workers AI.
2. Choose Use REST API, then Create a Workers AI API Token.
3. Copy the token and your Account ID.
4. Run `modelmath setup cloudflare`, enter your Account ID and paste the key when asked. It stays hidden while you paste.

**[Open the Cloudflare page](https://dash.cloudflare.com/?to=/:account/ai/workers-ai)**

Your text: Goes to Cloudflare. Not used for training. Checked 2026-12-29.

<a id="ollama"></a>

## No key: use your own computer

1. Download Ollama from ollama.com/download and open it.
2. Open a terminal and run: ollama pull gemma4:e2b
3. Wait for the download to finish. You don't need an account or a key.
4. Run `modelmath setup ollama`.

**[Download Ollama](https://ollama.com/download)**

## Keep your key safe

- Never paste a key into a chat, an issue, a web page or a file that you share.
- Do not type it as part of a command, because your terminal saves commands in its history.
- If a key leaks, delete it on the service's website and create a new one.
- On OpenRouter, set a spending limit when you create the key.
