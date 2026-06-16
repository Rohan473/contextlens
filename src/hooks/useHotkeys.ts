import { useEffect, useCallback, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { useAppStore } from "@/stores/appStore";
import { ContextData, ContextType } from "@/types";

export function useHotkeys() {
  const { showOverlay, apiKey, setError } = useAppStore();
  const isCapturingRef = useRef(false);
  const listenersRef = useRef<UnlistenFn[]>([]);

  const captureSelection = useCallback(async () => {
    if (isCapturingRef.current || !apiKey) return;
    isCapturingRef.current = true;

    try {
      const result = await invoke<{
        text: string;
        app_name: string;
        window_title: string;
      }>("capture_selection");

      if (!result.text?.trim()) {
        setError("No text selected. Please select some text and try again.");
        isCapturingRef.current = false;
        return;
      }

      const context: ContextData = {
        appName: result.app_name,
        windowTitle: result.window_title,
        contextType: "selection" as ContextType,
        selectedText: result.text,
        userInstruction: "",
        ocrText: "",
        timestamp: Date.now(),
      };

      showOverlay(context);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to capture selection"
      );
    } finally {
      isCapturingRef.current = false;
    }
  }, [apiKey, showOverlay, setError]);

  const captureClipboard = useCallback(async () => {
    if (isCapturingRef.current || !apiKey) return;
    isCapturingRef.current = true;

    try {
      const result = await invoke<{
        text: string;
        app_name: string;
        window_title: string;
      }>("capture_clipboard");

      if (!result.text?.trim()) {
        setError("Clipboard is empty or does not contain text.");
        isCapturingRef.current = false;
        return;
      }

      const context: ContextData = {
        appName: result.app_name,
        windowTitle: result.window_title,
        contextType: "clipboard" as ContextType,
        selectedText: result.text,
        userInstruction: "",
        ocrText: "",
        timestamp: Date.now(),
      };

      showOverlay(context);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to capture clipboard"
      );
    } finally {
      isCapturingRef.current = false;
    }
  }, [apiKey, showOverlay, setError]);

  const captureScreenshot = useCallback(async () => {
    if (isCapturingRef.current || !apiKey) return;
    isCapturingRef.current = true;

    try {
      const result = await invoke<{
        image_data: string;
        app_name: string;
        window_title: string;
      }>("capture_screenshot_full");

      if (!result.image_data) {
        setError("Screenshot capture failed.");
        isCapturingRef.current = false;
        return;
      }

      const context: ContextData = {
        appName: result.app_name,
        windowTitle: result.window_title,
        contextType: "screenshot" as ContextType,
        selectedText: "",
        userInstruction: "",
        ocrText: "",
        timestamp: Date.now(),
      };

      const { extractTextFromImage } = await import("@/services/ocr");
      const ocrText = await extractTextFromImage(result.image_data);

      if (!ocrText?.trim()) {
        setError("No text found in screenshot. Please try a different region.");
        isCapturingRef.current = false;
        return;
      }

      context.ocrText = ocrText;
      showOverlay(context);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to capture screenshot"
      );
    } finally {
      isCapturingRef.current = false;
    }
  }, [apiKey, showOverlay, setError]);

  useEffect(() => {
    const setupListeners = async () => {
      const unlistenSelection = await listen("hotkey-selection", () => {
        captureSelection();
      });
      const unlistenClipboard = await listen("hotkey-clipboard", () => {
        captureClipboard();
      });
      const unlistenScreenshot = await listen("hotkey-screenshot", () => {
        captureScreenshot();
      });

      listenersRef.current = [
        unlistenSelection,
        unlistenClipboard,
        unlistenScreenshot,
      ];
    };

    setupListeners();

    return () => {
      listenersRef.current.forEach((unlisten) => unlisten());
    };
  }, [captureSelection, captureClipboard, captureScreenshot]);

  return {
    captureSelection,
    captureClipboard,
    captureScreenshot,
  };
}