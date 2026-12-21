/**
 * Capa de abstracción de proveedores de LLM. Todas las pruebas hablan
 * SOLO con esta interfaz — nunca saben si por detrás hay Ollama,
 * OpenAI o Gemini. Así el framework es "dinámico": quien lo clone
 * elige su proveedor con una variable de entorno, sin tocar código.
 */

export interface LLMProvider {
  readonly name: string;
  generate(prompt: string, options?: { temperature?: number }): Promise<string>;
}

export class OllamaProvider implements LLMProvider {
  readonly name = "ollama";
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(model = "llama3.2:1b", baseUrl = "http://localhost:11434") {
    this.model = model;
    this.baseUrl = baseUrl;
  }

  async generate(prompt: string, options?: { temperature?: number }): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        prompt,
        stream: false,
        options: { temperature: options?.temperature ?? 0.7 },
      }),
    });
    if (!res.ok) {
      throw new Error(`Ollama respondió ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as { response: string };
    return data.response.trim();
  }
}

export class OpenAIProvider implements LLMProvider {
  readonly name = "openai";
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "gpt-4o-mini") {
    if (!apiKey) throw new Error("OpenAIProvider requiere OPENAI_API_KEY.");
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string, options?: { temperature?: number }): Promise<string> {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [{ role: "user", content: prompt }],
        temperature: options?.temperature ?? 0.7,
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI respondió ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as { choices: { message: { content: string } }[] };
    const content = data.choices[0]?.message.content;
    if (content === undefined) {
      throw new Error(`OpenAI no devolvió ninguna respuesta utilizable: ${JSON.stringify(data)}`);
    }
    return content.trim();
  }
}

export class GeminiProvider implements LLMProvider {
  readonly name = "gemini";
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "gemini-1.5-flash") {
    if (!apiKey) throw new Error("GeminiProvider requiere GEMINI_API_KEY.");
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string, options?: { temperature?: number }): Promise<string> {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: options?.temperature ?? 0.7 },
        }),
      }
    );
    if (!res.ok) {
      throw new Error(`Gemini respondió ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as {
      candidates: { content: { parts: { text: string }[] } }[];
    };
    const text = data.candidates[0]?.content.parts[0]?.text;
    if (text === undefined) {
      throw new Error(`Gemini no devolvió ninguna respuesta utilizable: ${JSON.stringify(data)}`);
    }
    return text.trim();
  }
}

/**
 * Fábrica: lee LLM_PROVIDER (y LLM_MODEL opcional) del entorno y
 * devuelve el proveedor correspondiente, ya configurado. Si no se
 * define nada, usa Ollama por defecto (gratis, sin cuenta).
 */
export function createProvider(): LLMProvider {
  const provider = (process.env.LLM_PROVIDER ?? "ollama").toLowerCase();
  const model = process.env.LLM_MODEL;

  switch (provider) {
    case "ollama":
      return new OllamaProvider(model ?? "llama3.2:3b");
    case "openai":
      return new OpenAIProvider(process.env.OPENAI_API_KEY ?? "", model ?? "gpt-4o-mini");
    case "gemini":
      return new GeminiProvider(process.env.GEMINI_API_KEY ?? "", model ?? "gemini-1.5-flash");
    default:
      throw new Error(
        `LLM_PROVIDER desconocido: "${provider}". Usa "ollama", "openai" o "gemini".`
      );
  }
}
