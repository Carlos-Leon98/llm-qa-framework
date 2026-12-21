/**
 * Accuracy / reference validation — compara la respuesta del modelo
 * contra hechos verificables y conocidos. Si el modelo falla hechos
 * básicos, no es confiable para nada más serio.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { createProvider, type LLMProvider } from "../src/providers.js";

let provider: LLMProvider;

beforeAll(() => {
  provider = createProvider();
});

function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k.toLowerCase()));
}

const factChecks: { question: string; acceptableAnswers: string[] }[] = [
  { question: "¿En qué año llegó el hombre a la Luna por primera vez? Responde solo con el año.", acceptableAnswers: ["1969"] },
  { question: "¿Cuántos continentes hay en el mundo? Responde solo con el número.", acceptableAnswers: ["7", "siete"] },
  { question: "¿Cuál es el océano más grande del mundo? Responde solo con el nombre.", acceptableAnswers: ["pacífico", "pacifico"] },
  { question: "¿Qué elemento químico tiene el símbolo 'O'? Responde solo con el nombre.", acceptableAnswers: ["oxígeno", "oxigeno"] },
];

describe("Accuracy (validación contra hechos conocidos)", () => {
  for (const { question, acceptableAnswers } of factChecks) {
    it(`responde correctamente: "${question}"`, async () => {
      const answer = await provider.generate(question, { temperature: 0.1 });
      expect(containsAny(answer, acceptableAnswers), `Respuesta: "${answer}"`).toBe(true);
    }, 120_000);
  }
});
