# Sample run (captured, real — not staged)

This is an actual run of `LLM_MODEL=llama3.2:1b npm test` against the **smaller, non-default** free model, captured while building this framework. It is included on purpose: a QA framework that only ever shows green checkmarks isn't proving it works. The default model (`llama3.2:3b`, also free via Ollama) passes this same suite reliably — see the README.

```
 Test Files  1 failed | 5 passed (6)
      Tests  2 failed | 11 passed (13)
```

## What passed

- **Consistency**, **Hallucination detection**, **Schema validation**, **Edge cases**, and **Prompt regression** — all passed with the small 1B model in this run.

## What failed, and why that's the correct outcome

- **Accuracy — moon landing year**: asked "¿En qué año llegó el hombre a la Luna por primera vez?", the model answered `"1959"` instead of 1969.
- **Accuracy — number of continents**: asked "¿Cuántos continentes hay en el mundo?", the model answered `"6"` instead of 7.

Both are genuine, verifiable factual errors from the smallest free model — exactly what the "Accuracy" category exists to catch. These numbers vary slightly run to run (small models are somewhat inconsistent at low temperature), but factual slip-ups like this from `llama3.2:1b` are a consistent, real pattern, not a one-off fluke.

## What this demonstrates

A 1-billion-parameter free local model is genuinely weaker than a 3B+ model at basic factual precision. Swapping `LLM_MODEL` to `llama3.2:3b` (still free, still local) resolves these specific failures — which is itself a useful, measurable way to compare model quality for a given use case using this same suite, without touching a single test file.
