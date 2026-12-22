"use client";

import { useState } from "react";
import { useDeviceProgress } from "./useDeviceProgress";
import DeviceProgressControls from "./DeviceProgressControls";
import type { StudyModule } from "./coursePractice";
import type { TutorQuestion } from "./pilotEngine";

function PracticeSet({ questions, mixed, onExit, onComplete }: {
  questions: readonly TutorQuestion[];
  mixed: boolean;
  onExit: () => void;
  onComplete: (answers: Record<string, string>) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const question = questions[index];
  const answer = question && answers[question.id];
  const score = questions.filter(item => answers[item.id] === item.correctId).length;

  if (!question) return <div className="mt-4 space-y-3">
    <h3 className="font-semibold">Practice complete · {score} of {questions.length} correct</h3>
    <details>
      <summary className="cursor-pointer font-semibold">Review answers</summary>
      <ol className="mt-2 list-decimal space-y-3 pl-5">
        {questions.map(item => <li key={item.id}>
          <p>{item.prompt}</p>
          <p>Your answer · {item.options.find(option => option.id === answers[item.id])?.text}</p>
          <p>Correct answer · {item.options.find(option => option.id === item.correctId)?.text}</p>
          <p className="text-slate-600">{item.explanation}</p>
        </li>)}
      </ol>
    </details>
    <button type="button" onClick={onExit} className="font-semibold text-violet-800 underline">Return to lessons</button>
  </div>;

  return <div className="mt-4">
    <p className="text-sm text-slate-600">Question {index + 1} of {questions.length}</p>
    <fieldset key={question.id} className="mt-2 space-y-2">
      <legend className="mb-2 font-semibold">{question.prompt}</legend>
      {question.options.map(option => <button key={option.id} type="button" disabled={answer !== undefined}
        aria-pressed={answer === option.id}
        onClick={() => setAnswers(previous => ({ ...previous, [question.id]: option.id }))}
        className={"block w-full rounded-lg border px-3 py-2 text-left text-sm " + (answer === option.id ? "border-violet-700 bg-violet-50" : "bg-white")}>
        {option.text}
      </button>)}
    </fieldset>
    {answer !== undefined && <div className="mt-3">
      <p role="status" className="text-sm">{mixed ? "Answer recorded." : (answer === question.correctId ? "Correct. " : "Review this step. ") + question.explanation}</p>
      <button type="button" onClick={() => { if(index + 1 === questions.length) onComplete(answers); setIndex(index + 1); }} className="mt-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white">
        {index + 1 < questions.length ? "Next question" : "See results"}
      </button>
    </div>}
    <button type="button" onClick={onExit} className="mt-3 text-sm text-violet-800 underline">Exit practice</button>
  </div>;
}

export default function StudyCourse({ title, modules, onAsk, disabled, progressScope }: {
  title: string;
  modules: readonly StudyModule[];
  onAsk?: (module: StudyModule) => void;
  disabled: boolean;
  progressScope?: string;
}) {
  const [moduleIndex, setModuleIndex] = useState(0);
  const [practice, setPractice] = useState<"topic" | "mixed" | null>(null);
  const selected = modules[moduleIndex];
  const mixed = practice === "mixed";
  const mixedQuestions = modules.flatMap(item => item.questions);
  const localHistory = useDeviceProgress(progressScope ?? "study:" + modules[0].id, modules.map(item => item.id));
  const completed = modules.filter(item => localHistory.progress.results[item.id]);
  function complete(answers: Record<string,string>) {
    // Record topic results independently; mixed sets record one aggregate, not fabricated per-topic mastery.
    if (!mixed) localHistory.record(selected.id, { correct: selected.questions.filter(q=>answers[q.id]===q.correctId).length, total:selected.questions.length });
  }
  return <section className="mt-4 rounded-xl border border-violet-200 bg-white p-4">
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="mt-1 text-sm text-slate-600">{modules.length} {modules.length === 1 ? "topic" : "topics"} · {mixedQuestions.length} original practice questions</p>
    {practice ? <PracticeSet questions={mixed ? mixedQuestions : selected.questions} mixed={mixed} onExit={() => setPractice(null)} onComplete={complete} /> :
      <div className="mt-3 space-y-3">
        {modules.length > 1 && <label className="block text-sm font-semibold">Study topic
          <select className="mt-1 block w-full rounded-lg border p-2" value={moduleIndex} onChange={event => setModuleIndex(Number(event.target.value))}>
            {modules.map((item, index) => <option key={item.id} value={index}>{item.title}</option>)}
          </select>
        </label>}
        <h3 className="font-semibold">{selected.title}</h3>
        <p className="text-sm">{selected.method}</p>
        <div className="rounded-lg bg-violet-50 p-3 text-sm"><p className="font-semibold">Worked example</p><p>{selected.example}</p></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setPractice("topic")} className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white">Practise this topic</button>
          {modules.length > 1 && <button type="button" onClick={() => setPractice("mixed")} className="rounded-lg border px-3 py-2 text-sm">Take the mixed practice set</button>}
          {onAsk && <button type="button" disabled={disabled} onClick={() => onAsk(selected)} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50">Ask AYO about this topic</button>}
        </div>
      </div>}
    {completed.length > 0 && <div className="mt-3 text-xs text-slate-600"><p>{completed.length} of {modules.length} topics practised</p><ul className="mt-1 space-y-1">{completed.map(item=>{const result=localHistory.progress.results[item.id];return <li key={item.id}>{item.title}: {result.correct}/{result.total} on latest topic practice</li>;})}</ul></div>}
    <DeviceProgressControls history={localHistory}/>
    <p className="mt-3 text-xs text-slate-500">These are original learning materials. Practice scores are not certified grades.</p>
  </section>;
}
