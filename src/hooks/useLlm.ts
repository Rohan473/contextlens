import { useCallback, useRef, useState } from "react";
import { useAppStore } from "@/stores/appStore";
import { streamLlmResponse, fallbackModel } from "@/services/api";
import { formatContextPayload, detectIntent, speakText } from "@/lib/utils";

export function useLlm() {
  const {
    apiKey,
    selectedModel,
    maxTokens,
    currentContext,
    presetMode,
    appendResponse,
    setLoading,
    setError,
    setAbortController,
  } = useAppStore();

  const [isSpeaking, setIsSpeaking] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const generate = useCallback(async () => {
    if (!currentContext) {
      setError("No context available");
      return;
    }

    if (!apiKey) {
      setError("API key not configured. Please set your OpenRouter API key in settings.");
      return;
    }

    const text = currentContext.selectedText || currentContext.ocrText || "";
    if (!text.trim()) {
      setError("No text content to analyze");
      return;
    }

    setLoading(true);
    setError(null);

    const detectedIntent = detectIntent(text, currentContext.ocrText);
    const prompt = formatContextPayload(currentContext, presetMode, detectedIntent);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setAbortController(controller);

    let modelToUse = selectedModel;
    let triedFallback = false;

    const onChunk = (chunk: string) => {
      appendResponse(chunk);
    };

    const onError = async (errorMessage: string) => {
      if (!triedFallback && selectedModel !== "openai/gpt-4o-mini") {
        triedFallback = true;
        modelToUse = fallbackModel(selectedModel);
        await streamLlmResponse(
          apiKey,
          modelToUse,
          prompt,
          maxTokens,
          onChunk,
          (err) => setError(err),
          controller.signal
        );
        return;
      }
      setError(errorMessage);
      setLoading(false);
    };

    await streamLlmResponse(
      apiKey,
      modelToUse,
      prompt,
      maxTokens,
      onChunk,
      onError,
      controller.signal
    );

    setLoading(false);
  }, [
    apiKey,
    selectedModel,
    maxTokens,
    currentContext,
    presetMode,
    appendResponse,
    setLoading,
    setError,
    setAbortController,
  ]);

  const regenerate = useCallback(async () => {
    useAppStore.getState().setResponse("");
    await generate();
  }, [generate]);

  const stop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setAbortController(null);
    }
    setLoading(false);
  }, [setLoading, setAbortController]);

  const speak = useCallback(async () => {
    const response = useAppStore.getState().response;
    if (!response || !apiKey || isSpeaking) return;

    try {
      setIsSpeaking(true);
      await speakText(response, apiKey);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to speak");
    } finally {
      setIsSpeaking(false);
    }
  }, [apiKey, isSpeaking, setError]);

  const stopSpeaking = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  return {
    generate,
    regenerate,
    stop,
    speak,
    stopSpeaking,
    isSpeaking,
  };
}