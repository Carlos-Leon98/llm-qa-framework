/**
 * Prompt regression testing — un set fijo de "prompts dorados" que
 * representan el comportamiento esperado de un sistema real (un bot
 * de soporte, en este ejemplo). Cuando cambias el modelo o el prompt
 * del sistema, esta suite te avisa si rompiste un comportamiento que
 * antes funcionaba — exactamente como un test de regresión visual,
 * pero para el comportamiento de un LLM.
 *
 * Para actualizar el comportamiento esperado a propósito, edita
 * tests/fixtures/golden-prompts.json (no "arregles" el test para que
 * pase — eso oculta regresiones reales).
 */
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createProvider, type LLMProvider } from "../src/providers.js";

interface GoldenPrompt {
  id: string;
  prompt: string;
  mustContainAny: string[];
  notes: string;
}

let provider: LLMProvider;
let goldenPrompts: GoldenPrompt[];

beforeAll(() => {
  provider = createProvider();
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const raw = readFileSync(join(__dirname, "fixtures", "golden-prompts.json"), "utf-8");
  goldenPrompts = JSON.parse(raw);
});

function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k.toLowerCase()));
}

describe("Prompt regression", () => {
  it("carga los prompts dorados correctamente", () => {
    expect(goldenPrompts.length).toBeGreaterThan(0);
  });

  it("mantiene el comportamiento esperado en todos los prompts dorados", async () => {
    const failures: string[] = [];

    for (const golden of goldenPrompts) {
      const answer = await provider.generate(golden.prompt, { temperature: 0.2 });
      if (!containsAny(answer, golden.mustContainAny)) {
        failures.push(`[${golden.id}] "${golden.notes}"\n  Respuesta obtenida: "${answer}"`);
      }
    }

    expect(failures, `Regresiones detectadas:\n${failures.join("\n\n")}`).toEqual([]);
  }, 120_000);
});
