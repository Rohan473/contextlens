export type PresetMode = "auto" | "explain" | "define" | "summarize" | "debug" | "simplify";

export type ContextType = "selection" | "clipboard" | "screenshot";

export interface ContextData {
  appName: string;
  windowTitle: string;
  contextType: ContextType;
  selectedText: string;
  userInstruction: string;
  ocrText: string;
  timestamp: number;
}

export interface HotkeyConfig {
  selection: string;
  screenshot: string;
  clipboard: string;
}

export interface Settings {
  apiKey: string;
  selectedModel: string;
  darkMode: boolean;
  voiceEnabled: boolean;
  ocrEnabled: boolean;
  maxTokens: number;
  hotkeys: HotkeyConfig;
  startMinimized: boolean;
  runAtStartup: boolean;
}

export interface LlmRequest {
  model: string;
  messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }>;
  stream: boolean;
  max_tokens?: number;
}

export interface LlmResponse {
  id: string;
  choices: Array<{
    delta: {
      content?: string;
    };
    finish_reason: string | null;
  }>;
}

export interface WindowInfo {
  appName: string;
  windowTitle: string;
}

export const DEFAULT_HOTKEYS: HotkeyConfig = {
  selection: "Ctrl+Shift+E",
  screenshot: "Ctrl+Shift+S",
  clipboard: "Ctrl+Shift+V",
};

export const DEFAULT_SETTINGS: Settings = {
  apiKey: "",
  selectedModel: "anthropic/claude-3.5-sonnet",
  darkMode: true,
  voiceEnabled: false,
  ocrEnabled: true,
  maxTokens: 300,
  hotkeys: DEFAULT_HOTKEYS,
  startMinimized: false,
  runAtStartup: false,
};

export const MODEL_OPTIONS = [
  { value: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
  { value: "anthropic/claude-3-haiku", label: "Claude 3 Haiku" },
  { value: "openai/gpt-4o-mini", label: "GPT-4o Mini" },
  { value: "openai/gpt-4o", label: "GPT-4o" },
  { value: "google/gemini-2.0-flash-exp", label: "Gemini 2.0 Flash" },
  { value: "meta-llama/llama-3.1-8b-instruct", label: "Llama 3.1 8B" },
];