import { useState, useEffect, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import { useAppStore } from "@/stores/appStore";
import { useLlm } from "@/hooks/useLlm";
import { cn } from "@/lib/utils";
import { PresetMode } from "@/types";
import {
  X,
  Copy,
  RefreshCw,
  Volume2,
  VolumeX,
  Send,
  Square,
  Pin,
  PinOff,
  Loader2,
} from "lucide-react";

const PRESETS: { value: PresetMode; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "explain", label: "Explain" },
  { value: "define", label: "Define" },
  { value: "summarize", label: "Summarize" },
  { value: "debug", label: "Debug" },
  { value: "simplify", label: "Simplify" },
];

export function Overlay() {
  const {
    isOverlayVisible,
    currentContext,
    response,
    isLoading,
    error,
    presetMode,
    hideOverlay,
    setPresetMode,
  } = useAppStore();

  const { generate, regenerate, stop, speak, stopSpeaking, isSpeaking } = useLlm();
  const [userInstruction, setUserInstruction] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const responseRef = useRef<HTMLDivElement>(null);

  const hasResponse = response.length > 0;

  const handleSubmit = useCallback(async () => {
    if (!currentContext || isLoading) return;

    const updatedContext = {
      ...currentContext,
      userInstruction,
    };
    useAppStore.getState().setCurrentContext(updatedContext);
    setUserInstruction("");
    await generate();
  }, [currentContext, userInstruction, isLoading, generate]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape" && !isPinned) {
        hideOverlay();
      }
      if (e.key === "Enter" && e.ctrlKey) {
        handleSubmit();
      }
      if (e.key === "c" && e.ctrlKey && hasResponse) {
        navigator.clipboard.writeText(response);
        e.preventDefault();
      }
    },
    [hideOverlay, isPinned, handleSubmit, hasResponse, response]
  );

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".no-drag")) return;
    setIsDragging(true);
    setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [position]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    },
    [isDragging, dragOffset]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    if (responseRef.current) {
      responseRef.current.scrollTop = responseRef.current.scrollHeight;
    }
  }, [response]);

  if (!isOverlayVisible) return null;

  return (
    <div
      className={cn(
        "fixed z-50 w-[480px] max-h-[600px] flex flex-col",
        "bg-card border border-border rounded-lg shadow-2xl",
        "transition-opacity duration-150"
      )}
      style={{
        left: position.x,
        top: position.y,
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        className={cn(
          "flex items-center justify-between px-4 py-3",
          "bg-gradient-to-r from-card to-secondary/30",
          "border-b border-border rounded-t-lg cursor-move",
          "select-none"
        )}
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-foreground">
            ContextLens
          </span>
          {currentContext && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-primary/20 text-primary">
              {currentContext.appName}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 no-drag">
          <button
            onClick={() => setIsPinned(!isPinned)}
            className="p-1.5 rounded hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors"
            title={isPinned ? "Unpin" : "Pin"}
          >
            {isPinned ? (
              <Pin size={14} className="text-primary" />
            ) : (
              <PinOff size={14} />
            )}
          </button>
          <button
            onClick={() => !isPinned && hideOverlay()}
            className="p-1.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
            title="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {currentContext && (
        <div className="px-4 py-2 border-b border-border/50 text-xs text-muted-foreground truncate">
          {currentContext.windowTitle}
        </div>
      )}

      <div className="flex items-center gap-1 px-4 py-2 border-b border-border/50 overflow-x-auto">
        {PRESETS.map((preset) => (
          <button
            key={preset.value}
            onClick={() => setPresetMode(preset.value)}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
              presetMode === preset.value
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/50 text-muted-foreground hover:text-foreground"
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="p-4 border-b border-border/50">
        <input
          type="text"
          value={userInstruction}
          onChange={(e) => setUserInstruction(e.target.value)}
          placeholder="Add context or ask a specific question..."
          className={cn(
            "w-full px-3 py-2 rounded-md text-sm",
            "bg-secondary/30 border border-border",
            "text-foreground placeholder:text-muted-foreground",
            "focus:outline-none focus:ring-1 focus:ring-primary"
          )}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
      </div>

      <div
        ref={responseRef}
        className={cn(
          "flex-1 overflow-y-auto p-4 min-h-[120px] max-h-[300px]",
          "scrollbar-thin"
        )}
      >
        {error && (
          <div className="text-destructive text-sm p-3 bg-destructive/10 rounded-md">
            {error}
          </div>
        )}

        {isLoading && !hasResponse && (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="animate-spin text-primary" size={24} />
          </div>
        )}

        {(hasResponse || (isLoading && hasResponse)) && (
          <div className="markdown-content text-sm text-foreground">
            <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
              {response}
            </ReactMarkdown>
          </div>
        )}

        {isLoading && hasResponse && (
          <span className="inline-block animate-pulse text-primary">▊</span>
        )}

        {!hasResponse && !isLoading && !error && (
          <div className="text-muted-foreground text-sm text-center">
            Press Enter or click Send to get an explanation
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-card rounded-b-lg">
        <div className="flex items-center gap-2 no-drag">
          {hasResponse && (
            <>
              <button
                onClick={() => navigator.clipboard.writeText(response)}
                className="p-2 rounded hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors"
                title="Copy (Ctrl+C)"
              >
                <Copy size={16} />
              </button>
              <button
                onClick={regenerate}
                className="p-2 rounded hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors"
                title="Regenerate"
              >
                <RefreshCw size={16} />
              </button>
              {isSpeaking ? (
                <button
                  onClick={stopSpeaking}
                  className="p-2 rounded hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors"
                  title="Stop speaking"
                >
                  <VolumeX size={16} />
                </button>
              ) : (
                <button
                  onClick={speak}
                  className="p-2 rounded hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors"
                  title="Speak"
                >
                  <Volume2 size={16} />
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 no-drag">
          {isLoading ? (
            <button
              onClick={stop}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-destructive/20 text-destructive hover:bg-destructive/30 text-sm font-medium transition-colors"
            >
              <Square size={14} />
              Stop
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!currentContext}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                currentContext
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-secondary text-muted-foreground cursor-not-allowed"
              )}
            >
              <Send size={14} />
              Send
            </button>
          )}
        </div>
      </div>
    </div>
  );
}