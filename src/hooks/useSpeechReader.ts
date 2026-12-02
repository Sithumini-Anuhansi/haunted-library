"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_RATE,
  SPEECH_RATES,
  isSpeechSupported,
  pickDefaultVoice,
  sortVoices,
  type SpeechRate,
} from "@/lib/speech";
import { INITIAL_ENGINE_STATE, SpeechEngine, type EngineState } from "@/lib/speech-engine";

const VOICE_KEY = "hl-voice-uri";
const RATE_KEY = "hl-voice-rate";
/** Some browsers never fire voiceschanged when they have no voices. */
const VOICES_TIMEOUT_MS = 1500;

interface Options {
  doc: PDFDocumentProxy;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Preferences are a convenience; ignore storage failures.
  }
}

function initialRate(): SpeechRate {
  const stored = Number(readStored(RATE_KEY));
  return SPEECH_RATES.find((r) => r === stored) ?? DEFAULT_RATE;
}

function browserLanguage(): string {
  return typeof navigator === "undefined" ? "en-US" : navigator.language || "en-US";
}

export function useSpeechReader({ doc, page, pageCount, onPageChange }: Options) {
  const [supported] = useState(isSpeechSupported);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    isSpeechSupported() ? window.speechSynthesis.getVoices() : [],
  );
  const [voicesSettled, setVoicesSettled] = useState(false);
  const [voiceURI, setVoiceURIState] = useState<string | null>(() => readStored(VOICE_KEY));
  const [rate, setRateState] = useState<SpeechRate>(initialRate);
  const [view, setView] = useState<EngineState>(INITIAL_ENGINE_STATE);

  const sortedVoices = useMemo(() => sortVoices(voices, browserLanguage()), [voices]);
  const selectedVoice = useMemo(
    () =>
      sortedVoices.find((v) => v.voiceURI === voiceURI) ??
      pickDefaultVoice(sortedVoices, browserLanguage()) ??
      null,
    [sortedVoices, voiceURI],
  );

  const [engine] = useState(() => new SpeechEngine(setView));

  // Hand the engine the latest values after every render.
  useEffect(() => {
    engine.configure({ doc, pageCount, voice: selectedVoice, rate, goToPage: onPageChange });
  });
  // Browsers load voices asynchronously and announce them with voiceschanged.
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const refresh = () => {
      setVoices([...synth.getVoices()]);
      setVoicesSettled(true);
    };
    synth.addEventListener("voiceschanged", refresh);
    const timer = setTimeout(() => setVoicesSettled(true), VOICES_TIMEOUT_MS);
    return () => {
      synth.removeEventListener("voiceschanged", refresh);
      clearTimeout(timer);
    };
  }, [supported]);

  // Follow page changes made anywhere in the reader.
  useEffect(() => {
    engine.notifyPageChanged(page);
  }, [engine, page]);

  // A different book, leaving the reader or closing the tab all end the speech.
  useEffect(() => {
    if (!supported) return;
    return () => engine.stop();
  }, [engine, doc, supported]);
  useEffect(() => {
    if (!supported) return;
    const onHide = () => engine.dispose();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      engine.dispose();
    };
  }, [engine, supported]);

  // Apply a new voice or speed immediately while reading.
  useEffect(() => {
    engine.restartCurrent();
  }, [engine, voiceURI, rate]);

  const setVoiceURI = useCallback((uri: string) => {
    setVoiceURIState(uri);
    writeStored(VOICE_KEY, uri);
  }, []);

  const setRate = useCallback((next: SpeechRate) => {
    setRateState(next);
    writeStored(RATE_KEY, String(next));
  }, []);

  return {
    supported,
    voices: sortedVoices,
    voicesSettled,
    selectedVoice,
    setVoiceURI,
    rate,
    setRate,
    status: view.status,
    segments: view.segments,
    segmentIndex: view.segmentIndex,
    message: view.message,
    play: useCallback(() => void engine.play(page), [engine, page]),
    pause: useCallback(() => engine.pause(), [engine]),
    resume: useCallback(() => engine.resume(), [engine]),
    stop: useCallback(() => engine.stop(), [engine]),
  };
}
