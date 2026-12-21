/**
 * Schema validation — muchos sistemas reales esperan que un LLM
 * devuelva JSON estructurado (para parsearlo en código), no prosa
 * libre. Esta categoría valida que, al pedirle un formato explícito,
 * el modelo de verdad lo respete y que el resultado sea parseable y
 * cumpla el esquema esperado.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { z } from "zod";
import { createProvider, type LLMProvider } from "../src/providers.js";

let provider: LLMProvider;

beforeAll(() => {
  provider = createProvider();
});

const PersonSchema = z.object({
  nombre: z.string(),
  edad: z.number(),
  profesion: z.string(),
});

/** Extrae el primer bloque { ... } de un texto que puede traer markdown/prosa alrededor. */
function extractJson(text: string): unknown {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error(`No se encontró un bloque JSON en la respuesta: "${text}"`);
  return JSON.parse(match[0]);
}

describe("Schema validation", () => {
  it("devuelve un JSON válido que cumple el esquema pedido", async () => {
    const prompt = [
      "Genera un personaje ficticio de ingeniera de software y responde",
      "ÚNICAMENTE con un objeto JSON con esta forma exacta, sin texto adicional:",
      '{ "nombre": string, "edad": number, "profesion": string }',
    ].join(" ");

    const answer = await provider.generate(prompt, { temperature: 0.4 });
    const parsed = extractJson(answer);

    const result = PersonSchema.safeParse(parsed);
    expect(result.success, `JSON no cumple el esquema: ${JSON.stringify(parsed)}`).toBe(true);
  }, 120_000);
});
