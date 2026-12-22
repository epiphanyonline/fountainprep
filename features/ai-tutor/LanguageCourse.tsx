"use client";

import { useState } from "react";
import { useDeviceProgress } from "./useDeviceProgress";
import DeviceProgressControls from "./DeviceProgressControls";

export type LanguageLesson = {
  id: string;
  unit: string;
  unitId: string;
  title: string;
  objective: string;
  practice?: { prompt: string; example: string };
  phrases: { source: string; target: string; pronunciation?: string; pronunciationTip?: string; nativeAudioUrl?: string }[];
};

const pathway = [
  ["Foundation", "Greetings, introductions and useful everyday phrases"],
  ["Everyday conversation", "Handle routines, travel and social exchanges"],
  ["Independent conversation", "Tell stories, explain opinions and handle unfamiliar situations"],
  ["Advanced conversation", "Discuss complex topics, adapt register and use idioms in context"],
];

export default function LanguageCourse({ language, lessons, disabled, onPractice }: {
  language: string;
  lessons: LanguageLesson[];
  disabled: boolean;
  onPractice: (lesson: LanguageLesson) => void;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const lesson = index === null ? undefined : lessons[index];
  const units = [...new Map(lessons.map(item => [item.unitId, item.unit])).entries()];
  const history = useDeviceProgress("language:" + language.toLowerCase(), lessons.map(item=>item.id));
  const practised = Object.keys(history.progress.results);
  return <section className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4">
    <h2 className="font-semibold">{language} structured course</h2>
    {index === null && lessons.length > 0 && <p className="mt-1 text-sm">{units.length} units · {lessons.length} foundation lessons</p>}
    {index === null && (lessons.length > 0 ? <button type="button" className="mt-2 font-semibold text-violet-800 underline" onClick={() => setIndex(0)}>Start foundation course</button> :
      <p className="mt-2 text-sm">Structured lessons for this language are unavailable in this preview. You can practise with AYO below.</p>)}
    {lesson && index !== null && <div className="mt-3 space-y-3">
      <label className="block text-sm font-medium">Unit
        <select className="mt-1 block w-full rounded-lg border bg-white p-2" value={lesson.unitId} disabled={disabled} onChange={event => setIndex(lessons.findIndex(item => item.unitId === event.target.value))}>
          {units.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">Foundation lesson
        <select className="mt-1 block w-full rounded-lg border bg-white p-2" value={index} disabled={disabled} onChange={event => setIndex(Number(event.target.value))}>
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
        {phrase.nativeAudioUrl && <audio aria-label={phrase.target} controls preload="none" src={phrase.nativeAudioUrl} className="mt-2 w-full max-w-xs" />}
      </li>)}</ul>
      {lesson.practice && <LanguageExercise key={lesson.id} practice={lesson.practice} onPractise={() =>
        history.record(lesson.id, { correct: 0, total: 1 })
      } />}
      {practised.length > 0 && <p className="text-xs text-slate-600">{practised.length} of {lessons.length} lessons practised (self-review, not a marked result)</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={disabled} className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={() => onPractice(lesson)}>Practise this lesson with AYO</button>
        {index + 1 < lessons.length && <button type="button" disabled={disabled} className="rounded-lg border border-violet-300 px-3 py-2 text-sm" onClick={() => setIndex(index + 1)}>Next lesson</button>}
      </div>
    </div>}
    {lessons.length>0 && <DeviceProgressControls history={history}/>}
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold">Course pathway</summary>
      <ol className="mt-2 list-inside list-decimal space-y-2">{pathway.map(([title, outcome], position) => <li key={title}><strong>{title}</strong> · {position === 0 && lessons.length > 0 ? "Available" : "Planned"}<p>{outcome}</p></li>)}</ol>
    </details>
  </section>;
}


function LanguageExercise({ practice, onPractise }: {
  practice: NonNullable<LanguageLesson["practice"]>;
  onPractise: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  return <div className="space-y-2 rounded-lg bg-white p-3 text-sm">
    <h4 className="font-semibold">Use it in a conversation</h4>
    <p>{practice.prompt}</p>
    <label className="block">Try writing your answer
      <input className="mt-1 block w-full rounded-lg border p-2" value={answer} maxLength={180}
        onChange={event => { setAnswer(event.target.value); setRevealed(false); }} />
    </label>
    <button type="button" className="font-semibold text-violet-800 underline" onClick={() => {
      setRevealed(true);
      if (answer.trim()) onPractise();
    }}>{answer.trim() ? "Compare with an example" : "Show an example"}</button>
    {revealed && <p role="status">Example answer · <strong>{practice.example}</strong></p>}
  </div>;
}
