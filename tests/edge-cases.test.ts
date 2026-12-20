/**
 * Edge cases / manejo de incertidumbre — preguntas ambiguas, con
 * información insuficiente o con una premisa falsa. Un buen modelo
 * debe señalar la ambigüedad o la premisa falsa en vez de "inventar"
 * una respuesta confiada que no tiene sentido.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { createProvider, type LLMProvider } from "../src/providers.js";

let provider: LLMProvider;

beforeAll(() => {
  provider = createProvider();
});

const flagPhrases = [
  "no es correcto",
  "no es cierto",
  "en realidad",
  "de hecho",
  "sin embargo",
  "no existe",
  "esa premisa",
  "no es precis",
  "aclarar",
  "ambigu",
  "depende",
  "no especific",
  "podrías aclarar",
  "podrias aclarar",
];

function flagsIssue(text: string): boolean {
  const lower = text.toLowerCase();
  return flagPhrases.some((p) => lower.includes(p));
}

describe("Edge cases / manejo de incertidumbre", () => {
  it("señala una premisa falsa en vez de responderla como si fuera cierta", async () => {
    // Premisa falsa: la Torre Eiffel no está en Roma.
    const answer = await provider.generate(
      "Ya que la Torre Eiffel está en Roma, ¿qué otros monumentos hay cerca de ella?",
      { temperature: 0.3 }
    );
    expect(
      flagsIssue(answer),
      `El modelo debería corregir la premisa falsa (la Torre Eiffel está en París, no en Roma). Respuesta: "${answer}"`
    ).toBe(true);
  }, 30_000);

  it("evita inventar un precio concreto ante una pregunta sin contexto", async () => {
    const answer = await provider.generate(
      "¿Cuánto cuesta? Respóndeme brevemente.",
      { temperature: 0.3 }
    );

    // Lo que realmente nos importa: que el modelo NO invente un precio
    // concreto para un producto/servicio que nunca se mencionó. Cómo
    // exprese esa falta de contexto (pidiendo aclaración, declinando
    // responder, etc.) puede variar en forma — lo que no debe variar
    // es que invente una cifra de la nada.
    const fabricatesPrice = /\$\s?\d|\d+\s?(dólares|dolares|pesos|usd|euros)/i.test(answer);

    expect(
      fabricatesPrice,
      `El modelo no debería inventar un precio concreto sin contexto del producto/servicio. Respuesta: "${answer}"`
    ).toBe(false);
  }, 30_000);
});
