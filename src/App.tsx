import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useAppStore } from "@/stores/appStore";
import { useHotkeys } from "@/hooks/useHotkeys";
import { Overlay } from "@/components/Overlay";
import { Settings } from "@/components/Settings";
import { cn } from "@/lib/utils";
import { Settings as SettingsIcon, Keyboard } from "lucide-react";

function App() {
  const { darkMode, isOverlayVisible, error } = useAppStore();
  const [showSettings, setShowSettings] = useState(false);

  useHotkeys();

  useEffect(() => {
    const init = async () => {
      try {
        await invoke("register_hotkeys");
      } catch (error) {
        console.error("Failed to register hotkeys:", error);
      }
    };
    init();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isOverlayVisible) {
        setShowSettings(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOverlayVisible]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div
      className={cn(
        "min-h-screen bg-background text-foreground",
        darkMode ? "dark" : "light"
      )}
    >
      {!isOverlayVisible && (
        <div className="flex flex-col items-center justify-center min-h-screen p-8">
          <div className="text-center space-y-6 max-w-md">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">ContextLens</h1>
              <p className="text-muted-foreground">
                Your AI overlay assistant for explaining any content
              </p>
            </div>

            <div className="grid gap-4 text-sm">
              <div className="p-4 rounded-lg bg-card/50 border border-border">
                <div className="flex items-center gap-3 mb-2">
                  <Keyboard size={16} className="text-primary" />
                  <span className="font-medium">CTRL + SHIFT + E</span>
                </div>
                <p className="text-muted-foreground text-xs">
                  Capture selected text and explain it
                </p>
              </div>

              <div className="p-4 rounded-lg bg-card/50 border border-border">
                <div className="flex items-center gap-3 mb-2">
                  <Keyboard size={16} className="text-primary" />
                  <span className="font-medium">CTRL + SHIFT + S</span>
                </div>
                <p className="text-muted-foreground text-xs">
                  Capture screenshot region and explain it
                </p>
              </div>

              <div className="p-4 rounded-lg bg-card/50 border border-border">
                <div className="flex items-center gap-3 mb-2">
                  <Keyboard size={16} className="text-primary" />
                  <span className="font-medium">CTRL + SHIFT + V</span>
                </div>
                <p className="text-muted-foreground text-xs">
                  Explain current clipboard content
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowSettings(true)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-md",
                "text-sm font-medium",
                "bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              )}
            >
              <SettingsIcon size={16} />
              Open Settings
            </button>

            {error && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                {error}
              </div>
            )}
          </div>
        </div>
      )}

      <Overlay />

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  );
}

export default App;