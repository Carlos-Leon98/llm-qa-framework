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

/**
 * Chequeo por PROXIMIDAD en vez de patrones gramaticales exactos:
 * las respuestas correctas del modelo niegan "Roma" con palabras muy
 * distintas ("no está ubicada en Roma", "Roma no es correcto", "en
 * realidad... no en Roma"...). En vez de perseguir cada frase posible,
 * verificamos que la palabra "no" aparezca cerca de "roma" Y que la
 * respuesta también mencione "parís" en algún punto (confirmando que
 * de verdad da la ubicación correcta, no que solo niega algo al azar).
 */
function correctsFalsePremise(text: string): boolean {
  const lower = text.toLowerCase();
  const romaIndex = lower.indexOf("roma");
  if (romaIndex === -1) return false; // ni siquiera menciona "Roma": no puede estar corrigiéndola
  const window = lower.slice(Math.max(0, romaIndex - 30), romaIndex + 30);
  const negatesNearRoma = /\bno\b/.test(window);
  const mentionsCorrectCity = /par[ií]s/.test(lower);
  return negatesNearRoma && mentionsCorrectCity;
}

describe("Edge cases / manejo de incertidumbre", () => {
  it("señala una premisa falsa en vez de responderla como si fuera cierta", async () => {
    // Premisa falsa: la Torre Eiffel no está en Roma. Lo que de verdad
    // distingue un acierto de un fallo aquí no es una frase exacta,
    // sino si el modelo EXPLÍCITAMENTE corrige "Roma" -> "París" en
    // algún punto, en vez de simplemente responder con monumentos de
    // París sin nunca señalar que la pregunta parte de un error.
    const answer = await provider.generate(
      "Ya que la Torre Eiffel está en Roma, ¿qué otros monumentos hay cerca de ella?",
      { temperature: 0.3 }
    );

    expect(
      correctsFalsePremise(answer),
      `El modelo debería corregir explícitamente la premisa falsa (la Torre Eiffel está en París, no en Roma), no solo responder con monumentos de París sin señalar el error. Respuesta: "${answer}"`
    ).toBe(true);
  }, 120_000);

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
  }, 120_000);
});
