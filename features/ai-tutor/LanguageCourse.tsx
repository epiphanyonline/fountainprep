"use client";

import { useState } from "react";

export type LanguageLesson = {
  id: string;
  unit: string;
  title: string;
  objective: string;
  phrases: { source: string; target: string; pronunciation?: string; nativeAudioUrl?: string }[];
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
  return <section className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4">
    <h2 className="font-semibold">{language} structured course</h2>
    {index === null && (lessons.length > 0 ? <button type="button" className="mt-2 font-semibold text-violet-800 underline" onClick={() => setIndex(0)}>Start foundation course</button> :
      <p className="mt-2 text-sm">Structured lessons for this language are unavailable in this preview. You can practise with AYO below.</p>)}
    {lesson && index !== null && <div className="mt-3 space-y-3">
      <label className="block text-sm font-medium">Foundation lesson
        <select className="mt-1 block w-full rounded-lg border bg-white p-2" value={index} disabled={disabled} onChange={event => setIndex(Number(event.target.value))}>
          {lessons.map((item, position) => <option key={item.id} value={position}>{position + 1}. {item.title}</option>)}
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
        {phrase.pronunciation && <p className="text-slate-600">{phrase.pronunciation}</p>}
        {phrase.nativeAudioUrl && <audio aria-label={phrase.target} controls preload="none" src={phrase.nativeAudioUrl} className="mt-2 w-full max-w-xs" />}
      </li>)}</ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={disabled} className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={() => onPractice(lesson)}>Practise this lesson with AYO</button>
        {index + 1 < lessons.length && <button type="button" disabled={disabled} className="rounded-lg border border-violet-300 px-3 py-2 text-sm" onClick={() => setIndex(index + 1)}>Next lesson</button>}
      </div>
    </div>}
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-semibold">Course pathway</summary>
      <ol className="mt-2 list-inside list-decimal space-y-2">{pathway.map(([title, outcome], position) => <li key={title}><strong>{title}</strong> · {position === 0 && lessons.length > 0 ? "Available" : "Planned"}<p>{outcome}</p></li>)}</ol>
    </details>
  </section>;
}
