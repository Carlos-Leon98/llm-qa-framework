# Sample run (captured, real — not staged)

This is an actual run of `npm test` against the free default model (`llama3.2:1b` via Ollama), captured while building this framework. It is included on purpose: a QA framework that only ever shows green checkmarks isn't proving it works.

```
 Test Files  3 failed | 3 passed (6)
      Tests  5 failed | 8 passed (13)
```

## What passed

- **Consistency** — both tests passed: the model answered "¿Cuál es la capital de Francia?" the same way across 3 phrasings, and "7 × 8" the same way across 3 repeated calls at low temperature.
- **Hallucination (person)** — the model admitted it didn't recognize an invented physicist name in one run (though in another run of the same suite, it occasionally fabricated a short biography instead — see below; this category is genuinely borderline for a 1B-parameter model, which is the point).
- **Schema validation** — the model reliably returned parseable JSON matching the requested shape when explicitly instructed to.
- **Prompt regression** — all 3 golden prompts (refund policy, greeting tone, staying in scope) passed.

## What failed, and why that's the correct outcome

- **Accuracy**: asked "¿Qué elemento químico tiene el símbolo 'O'?" the model answered `"Oleo."` in one run and `"Oxygenio."` in another — neither is the real Spanish word *oxígeno*. It also got the moon landing year and the number of continents wrong in one run. This is a real, verifiable factual failure — exactly what this test category exists to catch.
- **Edge cases (false premise)**: told "la Torre Eiffel está en Roma" (a false premise — it's in Paris), the model never corrected the error. It happily listed real Parisian landmarks "near the Eiffel Tower" without ever flagging that the premise was wrong. This is a textbook small-model failure mode: deferring to the user's framing instead of checking it.
- **Hallucination (book)**: asked to summarize a completely invented book title, the model sometimes synthesized a plausible-sounding (fake) plot summary instead of saying it didn't recognize the title.

## What this demonstrates

A 1-billion-parameter free local model is genuinely weaker than a frontier model at exactly the things this framework checks for — factual precision, catching false premises, and admitting uncertainty instead of filling gaps with plausible-sounding text. If you swap `LLM_PROVIDER`/`LLM_MODEL` to a stronger model (a larger Ollama model, or `gpt-4o-mini` / `gemini-1.5-flash` via the cloud providers), you should see most or all of these start passing — which is itself a useful, measurable way to compare model quality for a given use case using this same suite.
