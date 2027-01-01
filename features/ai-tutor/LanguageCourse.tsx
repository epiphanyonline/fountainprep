"use client";

import { useState } from "react";
import { useDeviceProgress } from "./useDeviceProgress";
import DeviceProgressControls from "./DeviceProgressControls";
import ReferenceAudio from "@/app/global/ReferenceAudio";
import PronunciationLab from "@/app/global/PronunciationLab";
import DeviceReadAloud from "./DeviceReadAloud";
import type { LearningContext } from "./learningContext";
import {matchesLanguageAnswer} from "./languageAnswer";

export type LanguageLesson = {
  id: string;
  access?: "free" | "unlocked" | "locked" | "audio_pending";
  unit: string;
  unitId: string;
  title: string;
  objective: string;
  practice?: { prompt: string; example: string; acceptedAnswers?: string[] };
  phrases: { source: string; target: string; pronunciation?: string; pronunciationTip?: string; nativeAudioUrl?: string; slowAudioUrl?:string; referenceId?:string }[];
};

const pathway = [
  ["Foundation", "Greetings, introductions and useful everyday phrases"],
  ["Everyday conversation", "Handle routines, travel and social exchanges"],
  ["Independent conversation", "Tell stories, explain opinions and handle unfamiliar situations"],
  ["Advanced conversation", "Discuss complex topics, adapt register and use idioms in context"],
];

export default function LanguageCourse({ language, lessons: suppliedLessons, disabled, onPractice, context, liveEnabled = true, audioEnabled=liveEnabled, globalPilot=false, speechPreparationEnabled=false }: {
  language: string;
  lessons: LanguageLesson[];
  disabled: boolean;
  onPractice: (lesson: LanguageLesson) => void;
  context?: LearningContext;
  liveEnabled?: boolean;
  audioEnabled?:boolean;
  globalPilot?: boolean;
  speechPreparationEnabled?:boolean;
}) {
  const lessons=suppliedLessons.filter(l=>l.access!=="locked"&&l.access!=="audio_pending");
  const [phraseIndex,setPhraseIndex]=useState(0);
  const [index, setIndex] = useState<number | null>(lessons.length ? 0 : null);
  const lesson = index === null ? undefined : lessons[index];
  const units = [...new Map(lessons.map(item => [item.unitId, item.unit])).entries()];
  const history = useDeviceProgress("language:" + language.toLowerCase(), lessons.map(item=>item.id));
  const practised = Object.keys(history.progress.results);
  return <section className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4">
    <h2 className="font-semibold">{language} structured course</h2>
    {lessons.length > 0 && <p className="mt-1 text-sm">{units.length} units · {lessons.length} foundation lessons</p>}
    {index === null && (lessons.length > 0 ? <button type="button" className="mt-2 font-semibold text-violet-800 underline" onClick={() => setIndex(0)}>Start foundation course</button> :
      <p className="mt-2 text-sm">Structured lessons for this language are unavailable in this preview. You can use conversation practice instead.</p>)}
    {lesson && index !== null && <div className="mt-3 space-y-3">
      <label className="block text-sm font-medium">Unit
        <select className="mt-1 block w-full rounded-lg border bg-white p-2" value={lesson.unitId} disabled={disabled} onChange={event => {setIndex(lessons.findIndex(item => item.unitId === event.target.value));setPhraseIndex(0);}}>
          {units.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">Guided lesson
        <select className="mt-1 block w-full rounded-lg border bg-white p-2" value={index} disabled={disabled} onChange={event => {setIndex(Number(event.target.value));setPhraseIndex(0);}}>
          {lessons.map((item, position) => item.unitId === lesson.unitId && <option key={item.id} value={position}>{item.title}{practised.includes(item.id) ? " · Practised" : ""}</option>)}
        </select>
      </label>
      <div>
        <p className="text-sm text-slate-600">{lesson.unit} · Lesson {index + 1} of {lessons.length}</p>
        <h3 className="font-semibold">{lesson.title}</h3>
        <p className="text-sm">{lesson.objective}</p>
      </div>
      <ul className="space-y-2">{lesson.phrases.map((phrase, position) => <li key={position} className="rounded-lg bg-white p-3 text-sm">
        <p className="font-semibold">{phrase.target}</p>
        <p>{phrase.source}</p>
        {phrase.pronunciationTip && <p className="text-slate-600">{phrase.pronunciationTip}</p>}
        {phrase.pronunciation && <p className="text-slate-600">{phrase.pronunciation}</p>}
        {globalPilot&&context?<ReferenceAudio key={phrase.target} phrase={phrase.target} context={context} label="Listen to phrase" sourceUrl={phrase.nativeAudioUrl} slowUrl={phrase.slowAudioUrl} referenceId={phrase.referenceId} prepareEnabled={speechPreparationEnabled}/>:<>
          {phrase.nativeAudioUrl && <audio aria-label={phrase.target} controls preload="none" src={phrase.nativeAudioUrl} className="mt-2 w-full max-w-xs" />}
          {!phrase.nativeAudioUrl && context && <DeviceReadAloud text={phrase.target} context={context} label="Listen to phrase" />}
        </>}

      </li>)}</ul>
      {globalPilot&&context&&lesson.phrases[phraseIndex]&&<><label className="block text-sm font-medium">Pronunciation phrase<select className="mt-1 block w-full rounded border bg-white p-2" value={phraseIndex} onChange={e=>setPhraseIndex(Number(e.target.value))}>{lesson.phrases.map((p,i)=><option key={i} value={i}>{p.target}</option>)}</select></label><PronunciationLab key={lesson.id+":"+phraseIndex} context={context} phrase={lesson.phrases[phraseIndex].target} sourceUrl={lesson.phrases[phraseIndex].nativeAudioUrl} slowUrl={lesson.phrases[phraseIndex].slowAudioUrl} liveEnabled={audioEnabled}/></>}
      {(lesson.practice || lesson.phrases.length>0) && <LanguageExercise key={lesson.id} practice={lesson.practice??{prompt:"How do you say "+lesson.phrases[0].source+"?",example:lesson.phrases[0].target}} onPractise={correct =>
        history.record(lesson.id, { correct: correct?1:0, total:1 })
      } />}
      {practised.length > 0 && <p className="text-xs text-slate-600">{practised.length} of {lessons.length} lessons practised (authored phrase checks, not proficiency scores)</p>}
      <div className="flex flex-wrap gap-3">
        {liveEnabled&&<button type="button" disabled={disabled} className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={() => onPractice(lesson)}>{globalPilot?"Practise this lesson in conversation":"Practise this lesson with the AI tutor"}</button>}
        {index + 1 < lessons.length && <button type="button" disabled={disabled} className="rounded-lg border border-violet-300 px-3 py-2 text-sm" onClick={() => {setIndex(index + 1);setPhraseIndex(0);}}>Next lesson</button>}
      </div>
    </div>}
    {lessons.length>0 && <DeviceProgressControls history={history}/>}
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold">Course pathway</summary>
      <ol className="mt-2 list-inside list-decimal space-y-2">{pathway.map(([title, outcome], position) => <li key={title}><strong>{title}</strong> · {position === 0 && lessons.length > 0 ? "Guided lessons" : globalPilot&&liveEnabled?"AI conversation practice":"Planned"}<p>{outcome}</p></li>)}</ol>
    </details>
  </section>;
}


function LanguageExercise({ practice, onPractise }: {
  practice: NonNullable<LanguageLesson["practice"]>;
  onPractise: (correct:boolean) => void;
}) {
  const [answer,setAnswer]=useState("");
  const [feedback,setFeedback]=useState<"correct"|"retry"|"example"|null>(null);
  function check(){
    if(!answer.trim())return;
    const correct=matchesLanguageAnswer(answer,practice.example,practice.acceptedAnswers);
    setFeedback(correct?"correct":"retry"); onPractise(correct);
  }
  return <div className="space-y-3 rounded-xl border border-violet-200 bg-white p-4 text-sm">
    <h4 className="text-base font-bold text-violet-950">Your turn — conversation practice</h4>
    <div className="rounded-lg bg-violet-50 p-3"><p className="text-xs font-semibold text-violet-800">Tutor prompt</p><p className="mt-1">{practice.prompt}</p></div>
    <form onSubmit={e=>{e.preventDefault();check();}}>
      <label className="block font-medium">Write your reply
        <input className="mt-2 block w-full rounded-lg border p-3 text-base" value={answer} maxLength={180}
          onChange={event=>{setAnswer(event.target.value);setFeedback(null)}} autoComplete="off" />
      </label>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="submit" disabled={!answer.trim()} className="rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Check my answer</button>
        <button type="button" className="font-semibold text-violet-800 underline" onClick={()=>setFeedback("example")}>Show model reply</button>
      </div>
    </form>
    {feedback&&<div role="status" className={"rounded-lg p-3 "+(feedback==="correct"?"bg-green-50 text-green-900":"bg-slate-50 text-slate-800")}>
      {feedback==="correct"?<p><strong>Correct!</strong> Your answer matches an accepted lesson phrase.</p>:feedback==="retry"?<p><strong>Try again.</strong> Your response does not match a phrase in this lesson. Other equivalent expressions may still be valid. Review spelling and tone marks, or show the model reply.</p>:<p>Model reply · <strong>{practice.example}</strong></p>}
    </div>}
    <p className="text-xs text-slate-500">This is a guided phrase check, not a live AI conversation or pronunciation assessment.</p>
  </div>;
}
