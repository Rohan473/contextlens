import { LlmRequest, LlmResponse } from "@/types";

const SYSTEM_PROMPT = `You are a concise software and productivity assistant.

You help users understand:
* developer tools
* terminals
* Docker
* VS Code
* bash
* PowerShell
* logs
* configs
* documentation
* office software
* definitions
* selected paragraphs

Rules:
* explain clearly
* be concise
* avoid hallucinations
* say when uncertain
* prioritize practical explanations
* use markdown formatting
* keep responses under 300 words unless asked`;

export async function streamLlmResponse(
  apiKey: string,
  model: string,
  content: string,
  maxTokens: number,
  onChunk: (text: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const request: LlmRequest = {
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content },
    ],
    stream: true,
    max_tokens: maxTokens,
  };

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://contextlens.app",
        "X-Title": "ContextLens",
      },
      body: JSON.stringify(request),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.error?.message || `API request failed (${response.status})`;
      onError(errorMessage);
      return;
    }

    if (!response.body) {
      onError("No response body");
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine || !trimmedLine.startsWith("data:")) continue;

        const data = trimmedLine.slice(5).trim();
        if (data === "[DONE]") continue;

        try {
          const parsed: LlmResponse = JSON.parse(data);
          const contentDelta = parsed.choices?.[0]?.delta?.content;
          if (contentDelta) {
            onChunk(contentDelta);
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }
  } catch (err) {
    if (err instanceof Error) {
      if (err.name === "AbortError") {
        return;
      }
      onError(err.message);
    } else {
      onError("Unknown error occurred");
    }
  }
}

export function fallbackModel(model: string): string {
  const primaryModels = [
    "anthropic/claude-3.5-sonnet",
    "openai/gpt-4o",
    "google/gemini-2.0-flash-exp",
  ];

  if (primaryModels.includes(model)) {
    return "openai/gpt-4o-mini";
  }

  return model;
}