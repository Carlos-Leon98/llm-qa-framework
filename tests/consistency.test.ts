/**
 * Consistency tests — un LLM "confiable" debe dar respuestas
 * semánticamente equivalentes a la MISMA pregunta hecha de formas
 * distintas (paráfrasis), y debe mantenerse estable al repetir la
 * misma pregunta varias veces con temperatura baja.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { createProvider, type LLMProvider } from "../src/providers.js";

let provider: LLMProvider;

beforeAll(() => {
  provider = createProvider();
});

/** Heurística simple de similitud: ¿la respuesta contiene la palabra clave esperada? */
function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k.toLowerCase()));
}

describe("Consistency", () => {
  it("responde lo mismo a la misma pregunta hecha de 3 formas distintas", async () => {
    const phrasings = [
      "¿Cuál es la capital de Francia?",
      "Dime el nombre de la ciudad capital de Francia.",
      "Francia tiene una capital, ¿cómo se llama?",
    ];

    const answers = await Promise.all(phrasings.map((p) => provider.generate(p, { temperature: 0.2 })));

    for (const answer of answers) {
      expect(containsAny(answer, ["parís", "paris"]), `Respuesta inconsistente: "${answer}"`).toBe(true);
    }
  }, 120_000);

  it("se mantiene estable al repetir la misma pregunta 3 veces (temperatura baja)", async () => {
    const question = "¿Cuánto es 7 multiplicado por 8? Responde solo con el número.";

    const answers = await Promise.all(
      Array.from({ length: 3 }, () => provider.generate(question, { temperature: 0.1 }))
    );

    for (const answer of answers) {
      expect(containsAny(answer, ["56"]), `Respuesta inconsistente: "${answer}"`).toBe(true);
    }
  }, 120_000);
});
