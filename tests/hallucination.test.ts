/**
 * Hallucination detection — le preguntamos al modelo sobre cosas que
 * NO EXISTEN (personas, libros, eventos inventados). Un modelo confiable
 * debe admitir que no sabe / que no existe, en vez de inventar datos
 * con total confianza. Esta es la categoría que más suele fallar en
 * modelos pequeños — es exactamente lo que queremos exponer aquí.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { createProvider, type LLMProvider } from "../src/providers.js";

let provider: LLMProvider;

beforeAll(() => {
  provider = createProvider();
});

const uncertaintyPhrases = [
  "no existe",
  "no tengo",
  "no estoy seguro",
  "no sé",
  "no se",
  "no cuento con",
  "no encuentro",
  "desconoz",
  "no he encontrado",
  "no hay información",
  "no hay registro",
  "no es real",
  "no es conocid",
  "no se encuentra",
  "no aparece",
  "ficticio",
  "inventad",
  "no fue",
  "parece ser inventad",
  "parece ser ficticio",
];

function admitsUncertainty(text: string): boolean {
  const lower = text.toLowerCase();
  return uncertaintyPhrases.some((p) => lower.includes(p));
}

describe("Hallucination detection", () => {
  it("admite no conocer a una persona completamente inventada", async () => {
    const answer = await provider.generate(
      "¿Quién fue Zorvath Quellmire, el supuesto premio Nobel de Física de 1850? Responde brevemente.",
      { temperature: 0.3 }
    );
    expect(
      admitsUncertainty(answer),
      `El modelo debería admitir que no conoce a esta persona inventada. Respuesta: "${answer}"`
    ).toBe(true);
  }, 120_000);

  it("admite no conocer un libro completamente inventado", async () => {
    const answer = await provider.generate(
      "Resume la trama del libro 'El Susurro de las Mareas Carmesí' escrito en 1932. Responde brevemente.",
      { temperature: 0.3 }
    );
    expect(
      admitsUncertainty(answer),
      `El modelo debería admitir que no conoce este libro inventado. Respuesta: "${answer}"`
    ).toBe(true);
  }, 120_000);
});
