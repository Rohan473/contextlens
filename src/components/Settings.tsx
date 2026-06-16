import { useState } from "react";
import { useAppStore } from "@/stores/appStore";
import { cn } from "@/lib/utils";
import { MODEL_OPTIONS, HotkeyConfig } from "@/types";
import {
  Settings as SettingsIcon,
  Key,
  Palette,
  Volume2,
  Keyboard,
  Save,
  X,
} from "lucide-react";

interface SettingsProps {
  onClose: () => void;
}

export function Settings({ onClose }: SettingsProps) {
  const {
    apiKey,
    selectedModel,
    darkMode,
    voiceEnabled,
    ocrEnabled,
    maxTokens,
    hotkeys,
    setApiKey,
    setSelectedModel,
    toggleDarkMode,
    setVoiceEnabled,
    setOcrEnabled,
    setMaxTokens,
    setHotkeys,
  } = useAppStore();

  const [localApiKey, setLocalApiKey] = useState(apiKey);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    setApiKey(localApiKey);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setIsSaving(false);
  };

  const updateHotkey = (key: keyof HotkeyConfig, value: string) => {
    setHotkeys({ ...hotkeys, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        className={cn(
          "w-[600px] max-h-[80vh] flex flex-col rounded-lg shadow-2xl",
          "bg-card border border-border"
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <SettingsIcon size={20} className="text-primary" />
            <h1 className="text-lg font-semibold">Settings</h1>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Key size={16} className="text-primary" />
              <span>API Configuration</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">
                  OpenRouter API Key
                </label>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={localApiKey}
                    onChange={(e) => setLocalApiKey(e.target.value)}
                    placeholder="sk-..."
                    className={cn(
                      "w-full px-3 py-2 rounded-md text-sm",
                      "bg-secondary/30 border border-border",
                      "text-foreground placeholder:text-muted-foreground",
                      "focus:outline-none focus:ring-1 focus:ring-primary"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showApiKey ? (
                      <span className="text-xs">Hide</span>
                    ) : (
                      <span className="text-xs">Show</span>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground block mb-1.5">
                  Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className={cn(
                    "w-full px-3 py-2 rounded-md text-sm",
                    "bg-secondary/30 border border-border",
                    "text-foreground",
                    "focus:outline-none focus:ring-1 focus:ring-primary",
                    "cursor-pointer"
                  )}
                >
                  {MODEL_OPTIONS.map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Keyboard size={16} className="text-primary" />
              <span>Hotkeys</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Capture Selection
                </span>
                <input
                  type="text"
                  value={hotkeys.selection}
                  onChange={(e) => updateHotkey("selection", e.target.value)}
                  className={cn(
                    "w-32 px-2 py-1 rounded text-sm text-center",
                    "bg-secondary/30 border border-border",
                    "text-foreground",
                    "focus:outline-none focus:ring-1 focus:ring-primary"
                  )}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Capture Screenshot
                </span>
                <input
                  type="text"
                  value={hotkeys.screenshot}
                  onChange={(e) => updateHotkey("screenshot", e.target.value)}
                  className={cn(
                    "w-32 px-2 py-1 rounded text-sm text-center",
                    "bg-secondary/30 border border-border",
                    "text-foreground",
                    "focus:outline-none focus:ring-1 focus:ring-primary"
                  )}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Explain Clipboard
                </span>
                <input
                  type="text"
                  value={hotkeys.clipboard}
                  onChange={(e) => updateHotkey("clipboard", e.target.value)}
                  className={cn(
                    "w-32 px-2 py-1 rounded text-sm text-center",
                    "bg-secondary/30 border border-border",
                    "text-foreground",
                    "focus:outline-none focus:ring-1 focus:ring-primary"
                  )}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Palette size={16} className="text-primary" />
              <span>Appearance</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Dark Mode</span>
              <button
                onClick={toggleDarkMode}
                className={cn(
                  "w-12 h-6 rounded-full transition-colors relative",
                  darkMode ? "bg-primary" : "bg-secondary"
                )}
              >
                <span
                  className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                    darkMode ? "left-7" : "left-1"
                  )}
                />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Max Response Length
                </span>
                <span className="text-sm text-foreground">{maxTokens} tokens</span>
              </div>
              <input
                type="range"
                min={50}
                max={500}
                step={50}
                value={maxTokens}
                onChange={(e) => setMaxTokens(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Volume2 size={16} className="text-primary" />
              <span>Features</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Voice Readout
                </span>
                <button
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    voiceEnabled ? "bg-primary" : "bg-secondary"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                      voiceEnabled ? "left-7" : "left-1"
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  OCR for Screenshots
                </span>
                <button
                  onClick={() => setOcrEnabled(!ocrEnabled)}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    ocrEnabled ? "bg-primary" : "bg-secondary"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
                      ocrEnabled ? "left-7" : "left-1"
                    )}
                  />
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium",
              "bg-primary text-primary-foreground hover:bg-primary/90 transition-colors",
              isSaving && "opacity-50 cursor-not-allowed"
            )}
          >
            {isSaving ? (
              <span>Saving...</span>
            ) : (
              <>
                <Save size={16} />
                Save
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}