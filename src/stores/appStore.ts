import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Settings, ContextData, DEFAULT_SETTINGS, PresetMode } from "@/types";

interface AppState extends Settings {
  currentContext: ContextData | null;
  isOverlayVisible: boolean;
  isLoading: boolean;
  response: string;
  error: string | null;
  presetMode: PresetMode;
  abortController: AbortController | null;

  setApiKey: (apiKey: string) => void;
  setSelectedModel: (model: string) => void;
  toggleDarkMode: () => void;
  setVoiceEnabled: (enabled: boolean) => void;
  setOcrEnabled: (enabled: boolean) => void;
  setMaxTokens: (tokens: number) => void;
  setHotkeys: (hotkeys: Settings["hotkeys"]) => void;
  setStartMinimized: (value: boolean) => void;
  setRunAtStartup: (value: boolean) => void;

  showOverlay: (context: ContextData) => void;
  hideOverlay: () => void;
  setCurrentContext: (context: ContextData | null) => void;

  setPresetMode: (mode: PresetMode) => void;

  setResponse: (text: string) => void;
  appendResponse: (text: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  setAbortController: (controller: AbortController | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      currentContext: null,
      isOverlayVisible: false,
      isLoading: false,
      response: "",
      error: null,
      presetMode: "auto",
      abortController: null,

      setApiKey: (apiKey) => set({ apiKey }),
      setSelectedModel: (selectedModel) => set({ selectedModel }),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      setVoiceEnabled: (voiceEnabled) => set({ voiceEnabled }),
      setOcrEnabled: (ocrEnabled) => set({ ocrEnabled }),
      setMaxTokens: (maxTokens) => set({ maxTokens }),
      setHotkeys: (hotkeys) => set({ hotkeys }),
      setStartMinimized: (startMinimized) => set({ startMinimized }),
      setRunAtStartup: (runAtStartup) => set({ runAtStartup }),

      showOverlay: (context) =>
        set({
          currentContext: context,
          isOverlayVisible: true,
          response: "",
          error: null,
          presetMode: "auto",
        }),

      hideOverlay: () =>
        set({
          isOverlayVisible: false,
          currentContext: null,
          response: "",
          error: null,
        }),

      setCurrentContext: (context) => set({ currentContext: context }),

      setPresetMode: (presetMode) => set({ presetMode }),

      setResponse: (text) => set({ response: text }),
      appendResponse: (text) => set((state) => ({ response: state.response + text })),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      setAbortController: (abortController) => set({ abortController }),

      reset: () =>
        set({
          currentContext: null,
          isOverlayVisible: false,
          isLoading: false,
          response: "",
          error: null,
          presetMode: "auto",
          abortController: null,
        }),
    }),
    {
      name: "contextlens-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        apiKey: state.apiKey,
        selectedModel: state.selectedModel,
        darkMode: state.darkMode,
        voiceEnabled: state.voiceEnabled,
        ocrEnabled: state.ocrEnabled,
        maxTokens: state.maxTokens,
        hotkeys: state.hotkeys,
        startMinimized: state.startMinimized,
        runAtStartup: state.runAtStartup,
      }),
    }
  )
);