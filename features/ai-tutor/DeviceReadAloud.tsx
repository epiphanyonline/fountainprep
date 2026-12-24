"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, Square } from "lucide-react";
import type { LearningContext } from "./learningContext";
import { voicePlan } from "./unifiedVoice";
import {chooseDeviceVoice} from "./deviceVoiceSelection";

export default function DeviceReadAloud({ text, context, label = "Read aloud", allowBrowserVoice=false }: { text: string; context: LearningContext; label?: string; allowBrowserVoice?:boolean }) {
  const playback = useRef<SpeechSynthesisUtterance[] | null>(null);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState("");
  const [alternative,setAlternative]=useState(false);
  const [waiting,setWaiting]=useState(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(() => {
    if(!("speechSynthesis" in window))return;
    // Chromium may populate the voice inventory asynchronously on the first page load.
    window.speechSynthesis.getVoices();
    const ready=()=>{if(window.speechSynthesis.getVoices().length){setWaiting(false);setStatus(s=>s.startsWith("Loading voices")?"Voices are available. Select Read aloud again.":s);}};
    window.speechSynthesis.addEventListener("voiceschanged",ready);
    return ()=>{window.speechSynthesis.removeEventListener("voiceschanged",ready);if(timer.current)clearTimeout(timer.current);if(playback.current){playback.current=null;window.speechSynthesis.cancel();}};
  }, []);

  function listen(browserService=false) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setStatus("Read-aloud is not supported by this browser.");return;
    }
    const speech = window.speechSynthesis;
    if (playback.current) {playback.current=null;speech.cancel();setPlaying(false);return;}
    const locale = voicePlan(context)?.locale ?? "en-GB";
    const plain = text.replace(/^[\s]*#{1,6}\s+/gm, "").replace(/[*`]/g, "").trim();
    const parts = locale.startsWith("zh") ? plain.split(/([\p{Script=Han}]+(?:[，。！？、][\p{Script=Han}]+)*[，。！？、]?)/u) : [plain];
    const voices = speech.getVoices(), utterances:SpeechSynthesisUtterance[]=[];
    if(!voices.length){
      setWaiting(true);setStatus("Loading voices from your browser…");
      if(timer.current)clearTimeout(timer.current);
      timer.current=setTimeout(()=>{setWaiting(false);setStatus("No voices are currently listed by this browser. Try again, or install the language’s voice in your device speech settings.");setAlternative(allowBrowserVoice);},1800);
      if(!browserService)return;
    }
    for (const part of parts) {
      if (!/[\p{L}\p{N}]/u.test(part)) continue;
      const language = locale.startsWith("zh") && !/\p{Script=Han}/u.test(part) ? "en-GB" : locale;
      const voice=chooseDeviceVoice(voices,language,browserService);
      if(!voice&&!browserService){
        setStatus(allowBrowserVoice?"An offline voice for this language is not installed. Use an available browser voice instead.":"Install an offline voice for this language in your device speech settings.");
        setAlternative(allowBrowserVoice);return;
      }
      if(!voice&&browserService&&voices.length){setStatus("No matching browser voice is available for this language. Install a voice in your device speech settings.");setAlternative(false);return;}
      const utterance=new SpeechSynthesisUtterance(part.trim());
      if(voice)utterance.voice=voice;
      // The explicit browser fallback can ask the browser to resolve a language voice itself.
      utterance.lang=voice?.lang??language;utterance.rate=0.9;utterances.push(utterance);
    }
    if (!utterances.length) return;
    const finish=(error?:string)=>{if(playback.current!==utterances)return;playback.current=null;if(error)speech.cancel();setPlaying(false);setStatus(error??"");};
    if(timer.current)clearTimeout(timer.current);
    speech.cancel();playback.current=utterances;setStatus("");setWaiting(false);setPlaying(true);setAlternative(false);
    for(const utterance of utterances)utterance.onerror=event=>{finish(event.error==="canceled"||event.error==="interrupted"?undefined:"This voice could not play. Try a different device voice or read the text.");if(allowBrowserVoice&&!browserService)setAlternative(true);};
    utterances[utterances.length-1].onend=()=>finish();
    for(const utterance of utterances)speech.speak(utterance);
  }
  return <div className="mt-2">
    <button type="button" onClick={()=>listen(false)} disabled={waiting} className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800 disabled:opacity-50">
      {playing?<Square size={14}/>:<Volume2 size={15}/>} {playing?"Stop listening":waiting?"Loading voices…":label}
    </button>
    {status&&<p role="status" className="mt-1 text-xs text-slate-600">{status}</p>}
    {alternative&&!playing&&<div className="mt-2"><button type="button" onClick={()=>listen(true)} className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800">Use browser voice</button><p className="mt-1 text-xs text-slate-500">May send the displayed text to the browser’s speech service. No Fountain Prep voice credits used.</p></div>}
  </div>;
}
