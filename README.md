# LLM QA Framework

[![CI](https://github.com/Carlos-Leon98/llm-qa-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/Carlos-Leon98/llm-qa-framework/actions/workflows/ci.yml)

A QA testing framework for LLM/AI-powered systems: consistency, factual accuracy, hallucination detection, structured-output (schema) validation, edge-case/uncertainty handling, and prompt regression testing — built with **TypeScript + Vitest**.

**Provider-agnostic by design.** Every test talks to a single `LLMProvider` interface. Swap `LLM_PROVIDER` in `.env` between `ollama` (free, local, default), `openai`, or `gemini` — no code changes required. Anyone who clones this repo can run the full suite for **$0** using [Ollama](https://ollama.com) locally.

## Why this exists

Testing an LLM-powered feature is not like testing a normal API: the "correct" output isn't one fixed string, and the same prompt can produce different answers each time. This framework treats that reality as the actual problem to test for, instead of ignoring it:

| Category | What it catches | Why it matters |
|---|---|---|
| **Consistency** | The model gives contradictory answers to the same question phrased differently, or drifts across repeated calls at low temperature. | If your chatbot tells one user "yes" and another "no" to the same question, trust collapses fast. |
| **Accuracy** | The model gets basic, verifiable facts wrong. | A model that fails grade-school facts will fail your domain facts too. |
| **Hallucination detection** | The model confidently invents details about things that don't exist, instead of admitting uncertainty. | This is the single most damaging LLM failure mode in production — confident fabrication, not an error message. |
| **Schema validation** | The model doesn't follow an explicit structured-output format (e.g. JSON) that your code depends on to parse the response. | If your backend expects `{"name": string}` and gets prose, your integration breaks silently. |
| **Edge cases / uncertainty** | The model answers a question built on a false premise, or invents specifics (like a price) for a request with no real context. | Real users ask broken, ambiguous, and leading questions constantly — this is where naive demos fall apart. |
| **Prompt regression** | A prompt or model change silently breaks a behavior that used to work (e.g. your support bot starts giving medical advice). | Prompts and model versions change over time; without a regression suite, you only find out from angry users. |

**This is a real suite, not a showcase that's rigged to pass.** The default model for local use and CI (`llama3.2:3b` via Ollama, still 100% free) passes the suite reliably. If you want to see the framework actually *catch* real model weaknesses live, switch `LLM_MODEL` to the smaller `llama3.2:1b` — it fails several of these checks genuinely (wrong factual answers, doesn't always catch a false premise, occasionally hallucinates). See [`docs/sample-run.md`](docs/sample-run.md) for a captured run with the exact failures explained.

## Quick start

```bash
npm install

# Option A — fully free, no account, no API key (recommended default):
# install Ollama from https://ollama.com, then:
ollama pull llama3.2:3b

cp .env.example .env   # defaults to LLM_PROVIDER=ollama / llama3.2:3b already
npm run typecheck
npm test
```

To use a different provider instead, edit `.env`:

```bash
# OpenAI
LLM_PROVIDER=openai
LLM_MODEL=gpt-4o-mini
OPENAI_API_KEY=sk-...

# Google Gemini (has a generous free tier)
LLM_PROVIDER=gemini
LLM_MODEL=gemini-1.5-flash
GEMINI_API_KEY=...
```

## Project structure

```
src/providers.ts          Provider abstraction: LLMProvider interface + Ollama/OpenAI/Gemini adapters + factory
tests/consistency.test.ts     Same question, different phrasings + repeated calls
tests/accuracy.test.ts        Known-fact verification
tests/hallucination.test.ts   Invented people/books — does the model admit it doesn't know?
tests/schema.test.ts          Structured JSON output validation (zod)
tests/edge-cases.test.ts      False premises, no-context questions
tests/regression.test.ts      Golden-prompt snapshot suite (tests/fixtures/golden-prompts.json)
.github/workflows/ci.yml      Installs Ollama *inside the CI runner* — the whole suite runs in CI for $0
```

## A note on cost and CI

This repo's CI pipeline installs Ollama directly on the GitHub Actions runner and pulls `llama3.2:3b` (~2GB) — the entire pipeline, including LLM inference, runs for free on every push, with no API key, no billing, and no secrets to manage. If you point it at OpenAI or Gemini instead, be mindful that CI would then make real metered API calls on every push; consider caching responses or running those tests manually/on a schedule rather than on every commit.

## Updating expected behavior

`tests/regression.test.ts` is a **golden-prompt** suite: a fixed set of prompts with the behavior they're expected to produce (`tests/fixtures/golden-prompts.json`). If you deliberately change your system prompt or model and a regression test starts failing, that's the suite doing its job — update the golden file to reflect the new intended behavior, don't loosen the assertion to make it pass silently.
