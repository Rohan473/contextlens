import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function detectIntent(
  text: string,
  ocrText?: string
): "define" | "explain" | "debug" | "summarize" {
  const content = text || ocrText || "";

  if (content.length < 20 && !content.includes(" ")) {
    return "define";
  }

  const stackTracePatterns = [
    /at\s+/i,
    /Exception|Error/i,
    /Traceback/i,
    /undefined|null|NaN/i,
    /Cannot read property/i,
    /TypeError|ReferenceError/i,
  ];

  for (const pattern of stackTracePatterns) {
    if (pattern.test(content)) {
      return "debug";
    }
  }

  const commandPatterns = [
    /^(npm|yarn|pnpm|npx|cargo|go|docker|kubectl|git|curl|wget)/,
    /\$\s*\w+/,
    /^\s*(\.\/|\\|\/)/,
    /&&\s*\w+/,
  ];

  for (const pattern of commandPatterns) {
    if (pattern.test(content)) {
      return "explain";
    }
  }

  if (content.length > 500) {
    return "summarize";
  }

  return "explain";
}

export function formatContextPayload(
  context: {
    appName: string;
    windowTitle: string;
    contextType: string;
    selectedText: string;
    userInstruction: string;
    ocrText: string;
  },
  presetMode: string,
  detectedIntent: string
): string {
  const instruction =
    presetMode !== "auto"
      ? presetMode
      : detectedIntent === "define"
      ? "Define this term concisely."
      : detectedIntent === "debug"
      ? "Help debug this issue. Explain what's wrong and how to fix it."
      : detectedIntent === "summarize"
      ? "Summarize the key points concisely."
      : "Explain what this is and what it does.";

  const userInstruction = context.userInstruction
    ? `\n\nUser's specific question: ${context.userInstruction}`
    : "";

  const contextInfo = `
Context:
- Application: ${context.appName}
- Window: ${context.windowTitle}
- Type: ${context.contextType}${context.ocrText ? "\n- OCR Text extracted from screenshot" : ""}

Selected Content:
${context.selectedText || context.ocrText || "(no text)"}${userInstruction}

Please ${instruction}`;

  return contextInfo;
}

export async function speakText(text: string, apiKey: string): Promise<void> {
  const response = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "tts-1",
      input: text.slice(0, 4096),
      voice: "alloy",
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate speech");
  }

  const audioBlob = await response.blob();
  const audioUrl = URL.createObjectURL(audioBlob);
  const audio = new Audio(audioUrl);

  return new Promise((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(audioUrl);
      reject(new Error("Audio playback failed"));
    };
    audio.play();
  });
}