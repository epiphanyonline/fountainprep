"use client";

import { useEffect, useRef, useState } from "react";
import type { LearningContext } from "./learningContext";
import { voicePlan } from "./unifiedVoice";

export default function DeviceReadAloud({ text, context, label = "Listen to AYO" }: { text: string; context: LearningContext; label?: string }) {
  const playback = useRef<SpeechSynthesisUtterance[] | null>(null);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => () => {
    if (playback.current) {
      playback.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  function listen() {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setStatus("This browser does not support read-aloud.");
      return;
    }
    const speech = window.speechSynthesis;
    if (playback.current) {
      playback.current = null;
      speech.cancel();
      setPlaying(false);
      return;
    }
    const locale = voicePlan(context)?.locale ?? "en-GB";
    const plain = text.replace(/^[\s]*#{1,6}\s+/gm, "").replace(/[*`]/g, "").trim();
    // A Mandarin lesson typically mixes English explanations with Han characters.
    const parts = locale.startsWith("zh") ? plain.split(/([\p{Script=Han}]+(?:[，。！？、][\p{Script=Han}]+)*[，。！？、]?)/u) : [plain];
    const voices = speech.getVoices().filter(voice => voice.localService);
    const utterances: SpeechSynthesisUtterance[] = [];
    for (const part of parts) {
      if (!/[\p{L}\p{N}]/u.test(part)) continue;
      const language = locale.startsWith("zh") && !/\p{Script=Han}/u.test(part) ? "en-GB" : locale;
      const voice = voices.find(item => item.lang.toLowerCase() === language.toLowerCase())
        ?? voices.find(item => item.lang.split("-")[0].toLowerCase() === language.split("-")[0].toLowerCase());
      if (!voice) {
        setStatus(voices.length ? "A required offline voice is missing. Add it in your device’s text-to-speech settings." :
          "No offline voices are available yet. Check your device’s text-to-speech settings and try again.");
        return;
      }
      const utterance = new SpeechSynthesisUtterance(part.trim());
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.9;
      utterances.push(utterance);
    }
    if (!utterances.length) return;
    const finish = (error?: string) => {
      if (playback.current !== utterances) return;
      playback.current = null;
      if (error) speech.cancel();
      setPlaying(false);
      setStatus(error ?? "");
    };
    speech.cancel();
    playback.current = utterances;
    setStatus("");
    setPlaying(true);
    for (const utterance of utterances) {
      utterance.onerror = event => finish(event.error === "canceled" || event.error === "interrupted" ? undefined : "Read-aloud could not play on this device.");
    }
    utterances[utterances.length - 1].onend = () => finish();
    for (const utterance of utterances) speech.speak(utterance);
  }

  return <div className="mt-2">
    <button type="button" onClick={listen} className="rounded-lg border border-violet-200 px-3 py-2 text-sm font-semibold text-violet-800">
      {playing ? "Stop listening" : label}
    </button>
    {status && <p role="status" className="mt-1 text-xs text-slate-600">{status}</p>}
  </div>;
}
