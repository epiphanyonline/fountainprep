"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import AnimatedAvatar from "@/app/global/AnimatedAvatar";
import {useGlobalProgress} from "@/app/global/ProgressProvider";
import {CreditGateNotice,useCreditGate} from "@/app/global/CreditAccessProvider";
import Link from "next/link";
import {supabase} from "@/app/lib/supabase";
import {GLOBAL_CHAT_LIMITS} from "./conversationBoundary";
import { readUnifiedReply, UNIFIED_STREAM_TYPE } from "./unifiedReplyStream";
import TutorReply from "./TutorReply";
import AttachmentPreview from "./AttachmentPreview";
import LearnerUsagePanel from "./LearnerUsagePanel";
import CareerPractice from "./CareerPractice";
import StudyCourse from "./StudyCourse";
import { examModules, homeworkModule, type StudyModule } from "./coursePractice";
import LanguageConversationStudio from "@/app/global/LanguageConversationStudio";
import LanguageCourse, { type LanguageLesson } from "./LanguageCourse";
import DeviceReadAloud from "./DeviceReadAloud";
import VoiceDictation from "@/app/global/VoiceDictation";
import {voicePlan} from "./unifiedVoice";
import SpokenReply from "./SpokenReply";
import VoiceRecordingPreview from "./VoiceRecordingPreview";
import { buildLearningPlan } from "./unifiedLearningPlan";
import { emptyMemory, recordMemory } from "./unifiedLearnerMemory";
import { assessmentQuestions, gradePractice, addEvidence, assessmentSummary, type AssessmentEvidence } from "./unifiedAssessment";
import type { TutorChatMessage } from "./conversationBoundary";
import { EXAM_TRACKS, LANGUAGES, SUBJECTS, EXAM_LABELS, LANGUAGE_LABELS, SUBJECT_LABELS, learningEntry, learningEntryContext, learningContextLabel as label, contextKey, parseLearningContext, parseLearningMode, type LearningContext, type LearningMode } from "./learningContext";

const categories = [
  { entry: "exam", title: "Prepare for an exam", description: "Learn concepts and practise exam questions." },
  { entry: "language", title: "Learn a language", description: "Build vocabulary and speaking confidence." },
  { entry: "homework", title: "Help with homework", description: "Work through your assignment step by step." },
  { entry: "professional", title: "Professional education", description: "Build career skills with workplace examples." },
  { entry: "general", title: "Explore a topic", description: "Study a subject at your own pace." },
] as const;

const modes: { value: LearningMode; label: string }[] = [
  { value: "teach", label: "Teach me" }, { value: "practise", label: "Let me practise" },
  { value: "simplify", label: "Explain simply" }, { value: "challenge", label: "Challenge me" },
];
function starter(context: LearningContext) {
  if (context.kind === "language") return "Teach me a simple greeting in " + label(context) + ".";
  if (context.kind === "exam") return "Teach me a foundational concept in " + label(context) + " and check my understanding.";
  if (context.kind === "homework") return "Show me how to approach a " + SUBJECT_LABELS[context.subject].toLowerCase() + " homework problem step by step.";
  return "Teach me a beginner-friendly concept in " + label(context).toLowerCase() + ".";
}
export default function UnifiedTutorWorkspace({ globalPilot = false, liveEnabled = false, voiceEnabled = false, visionEnabled = false, localMemoryEnabled = false, hostedMemoryEnabled = false, initialContext, initialTopic, languageLessons = {} }: { globalPilot?: boolean; languageLessons?: Record<string, LanguageLesson[]>; initialContext?: LearningContext; initialTopic?: string; liveEnabled?: boolean; voiceEnabled?: boolean; visionEnabled?: boolean; localMemoryEnabled?: boolean; hostedMemoryEnabled?: boolean }) {
  const cloud=useGlobalProgress();
  const [choosing, setChoosing] = useState(!initialContext && !localMemoryEnabled);
  const [dictating,setDictating]=useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const savedMode=localMemoryEnabled||hostedMemoryEnabled;
  const generation=useRef(0);
  const pending = useRef<AbortController | null>(null);
  const conversationEnd = useRef<HTMLDivElement>(null);
  const [liveTurn, setLiveTurn] = useState<{ question: string; answer: string } | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const [sessionVersion, setSessionVersion] = useState(0);
  const [pilotToken,setPilotToken]=useState("");
  const [pilotEmail,setPilotEmail]=useState("");
  const [pilotPassword,setPilotPassword]=useState("");
  const [pilotStatus,setPilotStatus]=useState("");
  const [memory, setMemory] = useState(emptyMemory);
  const [confirmWithdrawal, setConfirmWithdrawal] = useState(false);
  const [evidence, setEvidence] = useState<AssessmentEvidence[]>([]);
  const [feedback, setFeedback] = useState("");
  const [history, setHistory] = useState<TutorChatMessage[]>([]);
  const [context, setContext] = useState<LearningContext>(initialContext ?? learningEntryContext("exam"));
  const [mode, setMode] = useState<LearningMode>(initialContext?.kind === "language" ? "practise" : "teach");
  const [depth,setDepth]=useState<"standard"|"deep">("standard");
  const creditCost=depth==="deep"?2:1,credit=useCreditGate(creditCost);
  const [languageLevel,setLanguageLevel]=useState<"foundation"|"everyday"|"intermediate"|"advanced">("foundation");
  const [draft, setDraft] = useState(initialTopic??"");
  const [voiceTurn, setVoiceTurn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!hostedMemoryEnabled && !liveEnabled && !visionEnabled && !voiceEnabled) return;
    const sessionGeneration = generation;
    let userId: string | undefined;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") {
        userId = session?.user.id;
        return;
      }
      if (event !== "SIGNED_OUT" && (event !== "SIGNED_IN" || userId === session?.user.id)) return;
      userId = session?.user.id;
      sessionGeneration.current++;
      pending.current?.abort();
      pending.current = null;
      setSessionVersion(previous => previous + 1);
      setLiveTurn(null); setBusy(false); setCopied(null);
      setPilotToken(""); setMemory(emptyMemory()); setEvidence([]); setHistory([]);
      setConfirmWithdrawal(false);
      setFeedback(""); setDraft(""); setNotice(""); setError(""); setPilotStatus("");
    });
    return () => {
      sessionGeneration.current++;
      pending.current?.abort();
      subscription.unsubscribe();
    };
  }, [hostedMemoryEnabled, liveEnabled, visionEnabled, voiceEnabled]);

  useEffect(() => {
    if (liveTurn || history.length) conversationEnd.current?.scrollIntoView({ block: "nearest" });
  }, [liveTurn, history]);

  async function copyAnswer(index: number, answer: string) {
    const version = generation.current;
    try {
      await navigator.clipboard.writeText(answer);
      if (version === generation.current) setCopied(index);
    } catch {
      if (version === generation.current) setError("Could not copy the answer. You can select and copy the text.");
    }
  }
  function clearPilot(){
    generation.current++;
    setPilotToken("");setMemory(emptyMemory());setEvidence([]);setFeedback("");setHistory([]);setDraft("");setPilotPassword("");
    setLiveTurn(null);setCopied(null);setConfirmWithdrawal(false);
  }
  async function savedRequest(token:string,method="GET",body?:object){
    const version=generation.current;
    const response=await fetch("/api/ai-tutor-preview/memory",{method,cache:"no-store",credentials:"omit",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
    if(version!==generation.current)throw Error("Session changed");
    if([401,403,409].includes(response.status))clearPilot();
    if(!response.ok)throw Error("Memory request failed");
    const data=await response.json();
    if(data.status!=="saved_progress"||!Array.isArray(data.evidence)||!Array.isArray(data.memory?.entries))throw Error("Invalid snapshot");
    if(version!==generation.current)throw Error("Session changed");
    setMemory(data.memory);setEvidence(data.evidence);
    return data as import("./unifiedMemoryPersistence").MemorySnapshot;
  }
  async function loadHosted(){
    if(busy)return;setBusy(true);setPilotStatus("");clearPilot();
    try{const token=(await supabase.auth.getSession()).data.session?.access_token;if(!token)throw Error("Sign in required");await savedRequest(token);setPilotToken(token);setPilotStatus("Saved learning progress loaded.");}catch{clearPilot();setPilotStatus("Sign in with an authorised, enrolled Fountain Prep account to load progress.");}finally{setBusy(false);}
  }
  async function withdrawHostedMemory() {
    if (busy || !confirmWithdrawal || !pilotToken) return;
    const version = generation.current;
    setBusy(true);
    setPilotStatus("");
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token || version !== generation.current) return;
      const response = await fetch("/api/ai-tutor-preview/memory", {
        method: "DELETE", cache: "no-store", credentials: "omit",
        headers: { Authorization: "Bearer " + token },
      });
      if (version !== generation.current) return;
      if (!response.ok) throw Error("Memory could not be deleted");
      clearPilot();
      setPilotStatus("Saved learning progress was deleted and pilot enrolment was withdrawn.");
    } catch {
      if (version === generation.current) setPilotStatus("Could not delete saved progress. Try again.");
    } finally {
      if (version === generation.current) setConfirmWithdrawal(false);
      if (!pending.current) setBusy(false);
    }
  }
  async function pilotLogin(){
    if(busy)return;
    setBusy(true);setPilotStatus("");
    try{
      const response=await fetch("/api/ai-tutor-preview/memory-pilot",{method:"POST",cache:"no-store",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:pilotEmail.trim(),password:pilotPassword})});
      const data=await response.json();
      if(!response.ok||typeof data.token!=="string")throw Error("Login failed");
      await savedRequest(data.token);setPilotToken(data.token);setPilotStatus("Saved learning progress loaded.");
    }catch{clearPilot();setPilotStatus("Unable to sign in or load saved progress.");}
    finally{setPilotPassword("");setBusy(false);}
  }
  async function answerSaved(questionId:string,choiceId:string){
    if(busy||!pilotToken)return;
    setBusy(true);setFeedback("");
    try{
      const token=hostedMemoryEnabled?(await supabase.auth.getSession()).data.session?.access_token:pilotToken;
      if(!token)throw Error("Session expired");
      const data=await savedRequest(token,"POST",{context,questionId,choiceId});
      const recorded=data.evidence.find(e=>e.context===contextKey(context)&&e.questionId===questionId);
      const explanation=gradePractice(context,questionId,choiceId)?.explanation;
      setFeedback(recorded?((recorded.correct?"Recorded first attempt: correct. ":"Recorded first attempt: incorrect. ")+(explanation??"")):"No saved result returned.");
    }catch{setFeedback("Could not confirm saved answer. Reload progress before retrying.");}
    finally{setBusy(false);}
  }
  function change(next: LearningContext) {
    if (contextKey(next) === contextKey(context)) return;
    setVoiceOpen(false); setVoiceTurn(false);
    setLiveTurn(null); setCopied(null);
    setContext(next); setFeedback(""); setHistory([]); setDraft(""); setNotice(""); setError(""); setMode(next.kind === "language" ? "practise" : "teach");
  }
  async function submit(text = draft) {
    if(dictating)return;
    if (busy || pending.current || !text.trim() || localMemoryEnabled || (globalPilot&&credit.blocked)) return;
    const controller = new AbortController();
    const version = generation.current;
    pending.current = controller;
    setBusy(true); setNotice(""); setError(""); setCopied(null);
    const message: TutorChatMessage = { role: "user", content: text.trim() };
    if (liveEnabled) setLiveTurn({ question: message.content, answer: "" });
    // Trim only complete exchanges from the provider context. Keep the displayed conversation.
    let outgoing = [...history.slice(globalPilot?-16:-10), message];
    const payload = () => JSON.stringify({ context, mode, messages: outgoing,...(globalPilot?{depth,...(context.kind==="language"?{languageLevel}:{})}:{}) });
    while (outgoing.length > 1 && (outgoing.reduce((n,m) => n + m.content.length, 0) > (globalPilot?GLOBAL_CHAT_LIMITS.totalChars:7500) || new TextEncoder().encode(payload()).length > (globalPilot?GLOBAL_CHAT_LIMITS.requestBytes:12000))) outgoing = outgoing.slice(2);
    try {
      const token = (liveEnabled || globalPilot) ? (await supabase.auth.getSession()).data.session?.access_token : undefined;
      controller.signal.throwIfAborted();
      if ((liveEnabled || globalPilot) && !token) {
        setError("Please sign in to Fountain Prep before asking a question. Your question has been retained.");
        return;
      }
      const response = await fetch(globalPilot ? "/global/api/chat" : "/api/ai-tutor-preview/unified", {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token, Accept: UNIFIED_STREAM_TYPE } : {}) },
        body: payload(), signal: controller.signal,
      });
      controller.signal.throwIfAborted();
      if (version !== generation.current) return;
      if (!response.ok) {
        setError(response.status === 403 ? "This account is not authorised for the AI pilot." :
          response.status === 429 ? "Your AI request allowance has been reached. Please try again later." :
          "AI is temporarily unavailable. Your question has been retained.");
        return;
      }
      const expected = { context: contextKey(context), mode };
      if (liveEnabled) {
        const answer = await readUnifiedReply(response, expected, answer => {
          if (!controller.signal.aborted && version === generation.current) {
            setLiveTurn({ question: message.content, answer });
          }
        },globalPilot?GLOBAL_CHAT_LIMITS.responseChars:undefined);
        controller.signal.throwIfAborted();
        if (version !== generation.current) return;
        setMemory(previous => recordMemory(previous, context, mode, new Date().toISOString()));
        setHistory(previous => [...previous, message, { role: "assistant", content: answer }]);
        if(globalPilot)cloud?.record({scope:"ayo:"+contextKey(context),item:"conversation-completed",correct:1,total:1});
        if (hostedMemoryEnabled && pilotToken && token) {
          void savedRequest(token).catch(() => {
            if (version === generation.current) setPilotStatus("Could not refresh saved progress. Try loading it again.");
          });
        }
      } else {
        const data = await response.json();
        controller.signal.throwIfAborted();
        if (version !== generation.current) return;
        if (data.status !== "validated" || data.live !== false || data.context !== expected.context || data.mode !== mode) {
          throw Error("Unexpected preview response");
        }
        setNotice("Request validated for " + label(context) + ". Live AI replies are not enabled in this workspace yet.");
      }
      setDraft("");
    } catch (cause) {
      if (version !== generation.current) return;
      if (controller.signal.aborted) {
        setNotice("Generation stopped. Your question is ready to resend.");
      } else {
        setError(cause instanceof Error && cause.message === "quota_unavailable"
          ? "Your AI request allowance is unavailable or has been reached."
          : "Unable to complete the reply. Your question has been retained.");
      }
    } finally {
      if(globalPilot)await credit.refresh();
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
      if (!controller.signal.aborted && version === generation.current) setLiveTurn(null);
    }
  }
  const plan = buildLearningPlan(context,evidence,memory,new Date().toISOString());
  const summary = assessmentSummary(context,evidence);
  const question = assessmentQuestions(context).find(q=>!evidence.some(e=>e.context===contextKey(context)&&e.questionId===q.id));
  const activity = memory.entries.find(e=>contextKey(e.context)===contextKey(context));
  const options = context.kind === "exam" ? EXAM_TRACKS.map(value => ({value, label: EXAM_LABELS[value]}))
    : context.kind === "language" ? LANGUAGES.map(value => ({value, label: LANGUAGE_LABELS[value]}))
    : SUBJECTS.filter(value => (value !== "financial-literacy" || (globalPilot && context.subject==="financial-literacy")) && (!globalPilot || value !== "science")).map(value => ({value, label: SUBJECT_LABELS[value]}));
  const selection = context.kind === "exam" ? context.track : context.kind === "language" ? context.language : context.subject;
  function sendVoice(text: string) {
    setDraft(text);
    setVoiceTurn(true);
    void submit(text);
  }

  const canSendVoice = voiceEnabled && liveEnabled;
  const homework = context.kind === "homework" ? homeworkModule(context.subject) : undefined;
  const studyModules = context.kind === "exam" ? examModules(context.track) : homework ? [homework] : null;
  function prepareTopic(module: StudyModule) {
    setMode("practise");
    setDraft("Help me practise " + module.title + ". Explain the approach with a fresh example, then wait for my attempt.");
    setNotice(""); setError("");
    document.getElementById("unified-message")?.focus();
  }
  const opener = context.kind === "language" && context.language === "spanish"
    ? { line: "¡Hola! ¿Cómo estás?", meaning: "Hello! How are you?", audio: "/audio/ayo/spanish-greeting.mp3" }
    : context.kind === "language" && context.language === "mandarin"
      ? { line: "你好！你好吗？", meaning: "Hello! How are you?", pronunciation: "Nǐ hǎo! Nǐ hǎo ma?", audio: "/audio/ayo/mandarin-greeting.mp3" }
      : null;
  return (
    <main className="min-h-screen bg-[#faf9fd] px-4 py-8 text-slate-900 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold tracking-wide text-violet-800">FOUNTAIN PREP <span className="font-normal text-slate-500"> / AI learning</span></p>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600">{globalPilot ? "Private pilot" : "Development preview"}</span>
        </header>
        {choosing && <section className="py-9 text-center sm:py-12">
          <div aria-hidden="true" className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-700 text-xl font-bold text-white">A</div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">What would you like to learn today?</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">One learning companion for your exams, languages, homework and everyday curiosity.</p>
        </section>}
        {!choosing && (liveEnabled || voiceEnabled || visionEnabled) && !localMemoryEnabled && <LearnerUsagePanel key={sessionVersion+":"+history.length} globalPilot={globalPilot}/>}
        {!choosing && hostedMemoryEnabled && <details className="mb-5 rounded-2xl border border-violet-200 bg-white p-5">
          <summary className="cursor-pointer font-semibold">Saved learning progress</summary>
          <p className="text-sm">Use your enrolled Fountain Prep account to load assessment results and AI learning activity.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button disabled={busy} onClick={()=>void loadHosted()} className="rounded bg-violet-700 p-2 text-white">Load or refresh saved progress</button>
            {pilotToken && !confirmWithdrawal && <button type="button" disabled={busy} className="text-sm underline" onClick={()=>setConfirmWithdrawal(true)}>Withdraw from saved progress</button>}
          </div>
          {confirmWithdrawal && <div className="mt-3 space-y-2">
            <p className="text-sm">Withdrawing permanently deletes your saved AI learning activity and knowledge-check results.</p>
            <button type="button" disabled={busy} className="mr-3 rounded border border-red-600 p-2 text-sm text-red-700" onClick={()=>void withdrawHostedMemory()}>Withdraw and delete progress</button>
            <button type="button" disabled={busy} className="text-sm underline" onClick={()=>setConfirmWithdrawal(false)}>Cancel</button>
          </div>}
          <p role="status" className="mt-2 text-sm">{pilotStatus}</p>
        </details>}
        {localMemoryEnabled && <section className="mb-5 rounded-2xl border border-violet-200 bg-white p-5">
          <h2 className="font-semibold">Local saved learning progress</h2>
          {!pilotToken ? <form onSubmit={e=>{e.preventDefault();void pilotLogin();}} className="mt-3 space-y-3">
            <label className="block text-sm">Fictional email<input className="block w-full rounded border p-2" type="email" required value={pilotEmail} onChange={e=>setPilotEmail(e.target.value)} disabled={busy}/></label>
            <label className="block text-sm">Local test password<input className="block w-full rounded border p-2" type="password" required minLength={6} maxLength={128} value={pilotPassword} onChange={e=>setPilotPassword(e.target.value)} disabled={busy}/></label>
            <button disabled={busy} className="rounded bg-violet-700 p-2 text-white">Sign in and load progress</button>
          </form>:<div className="mt-3 flex gap-3"><button disabled={busy} onClick={()=>{setBusy(true);void savedRequest(pilotToken).then(()=>setPilotStatus("Saved progress reloaded.")).catch(()=>setPilotStatus("Reload failed.")).finally(()=>setBusy(false));}}>Reload saved progress</button><button disabled={busy} onClick={()=>{clearPilot();setPilotStatus("Session cleared. Saved records remain.");}}>Clear session</button></div>}
          <p role="status" className="mt-2 text-sm">{pilotStatus}</p>
          <p className="text-xs text-slate-500">Synthetic accounts only. Live AI is disabled. Manage pilot withdrawal on the standalone memory pilot page.</p>
        </section>}
        {choosing ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Learning categories">
          {categories.map(item => <button key={item.entry} type="button" disabled={busy} aria-pressed={learningEntry(context) === item.entry} onClick={() => {change(learningEntryContext(item.entry));setChoosing(false);}}
            className={"rounded-2xl border p-4 text-left transition disabled:opacity-60 " + (learningEntry(context) === item.entry ? "border-violet-500 bg-violet-50 ring-1 ring-violet-500" : "border-slate-200 bg-white hover:border-violet-300")}>
            <span className="mt-1 block font-semibold">{item.title}</span>
            <span className="mt-1 block text-sm text-slate-600">{item.description}</span>
          </button>)}
          <Link href="/financial-education" className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-violet-300"><strong>Financial Literacy Academy</strong><span className="mt-1 block text-sm text-slate-600">Open the existing academy</span></Link>
        </div> : <>
        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold">{label(context)}</h1>
            <button type="button" disabled={busy} onClick={() => setChoosing(true)} className="text-sm font-semibold text-violet-800 underline">Change learning area</button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="text-sm font-semibold" htmlFor="learning-context">Choose your {context.kind === "language" ? "language" : "subject"}</label>
            <select id="learning-context" value={selection} disabled={busy} className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              onChange={event => {
                const value = event.target.value;
                const next = parseLearningContext(context.kind === "exam" ? {kind:"exam",track:value} : context.kind === "language" ? {kind:"language",language:value,level:"foundation"} : {kind:context.kind,subject:value});
                if (next) change(next);
              }}>
              {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          {studyModules && <StudyCourse key={contextKey(context)} title={context.kind === "exam" ? "Exam study and practice" : "Homework skills"} modules={studyModules}
            onAsk={globalPilot && !liveEnabled ? undefined : prepareTopic} disabled={busy || localMemoryEnabled} />}
          {globalPilot && learningEntry(context) === "professional" && <Link href="/global?learn=professional" className="mt-4 block rounded-xl bg-violet-700 p-4 font-semibold text-white">Start job interview preparation →</Link>}
          {learningEntry(context) === "professional" && !globalPilot && <CareerPractice globalPilot={globalPilot} disabled={busy || localMemoryEnabled} onPractise={request => {
            setMode("practise"); setDraft(request); setNotice(""); setError("");
            document.getElementById("unified-message")?.focus();
          }} />}
          {(!globalPilot&&context.kind === "language") && <div aria-label="Conversation participants" className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-violet-950 p-3 text-white">
            <div className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-xl bg-white/10 p-2">
              {globalPilot?<AnimatedAvatar size={72} thinking={busy}/>:<Image src="/images/ayo/ayo-teacher.png" alt="" width={52} height={52} className="h-13 w-13 rounded-full object-cover object-top"/>}
              <p className="text-sm font-semibold">AI tutor</p>
              {busy && <p role="status" className="text-xs text-violet-200">Preparing a reply…</p>}
            </div>
            <div className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-xl bg-white/10 p-2">
              <span aria-hidden="true" className="grid h-13 w-13 place-items-center rounded-full bg-violet-700 text-lg font-bold">You</span>
              <p className="text-sm font-semibold">You · Learner</p>
            </div>
          </div>}
          {globalPilot && liveEnabled && !history.length && !liveTurn && <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4">
            <h2 className="font-semibold">{context.kind==="language"?"Start a live conversation with the AI tutor":"Start learning with the AI tutor"}</h2>
            <p className="mt-1 text-sm text-slate-600">{context.kind==="language"?"Have a short exchange, receive corrections and practise the next question.":"Ask something you want to understand or let the AI tutor guide your first exercise."}</p>
            <div className="mt-3 flex flex-wrap gap-3"><button type="button" disabled={busy||credit.blocked} onClick={()=>void submit(context.kind==="language"?(draft.trim()||"Start a "+languageLevel+" conversation in "+label(context)+". Greet me in the target language and ask one short question; wait for my answer."):(draft.trim()||starter(context)))} className="rounded-xl bg-violet-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{context.kind==="language"?"Start conversation":"Start a guided lesson"}</button><button type="button" onClick={()=>document.getElementById("unified-message")?.focus()} className="rounded-xl border border-violet-300 px-4 py-3 text-sm font-semibold text-violet-800">Type my own question</button></div>
          </div>}
          {globalPilot&&context.kind==="language"&&liveEnabled&&<LanguageConversationStudio language={label(context)} level={languageLevel} setLevel={setLanguageLevel} disabled={busy} onSelect={prompt=>{setMode("practise");setDraft(prompt);setError("");setNotice("");document.getElementById("unified-message")?.focus();}}/>}
          {context.kind === "language" && <details className="mt-4" open={globalPilot&&!liveEnabled}>
            <summary className="cursor-pointer text-sm font-semibold text-violet-800">Structured lessons</summary>
            <LanguageCourse key={context.language} language={label(context)} lessons={languageLessons[context.language] ?? []} disabled={busy} context={context} liveEnabled={!globalPilot||liveEnabled} globalPilot={globalPilot} onPractice={lesson => {
            const examples = lesson.phrases.slice(0, 3).map(phrase => phrase.target + " (" + phrase.source + ")").join(", ");
            setMode("practise");
            setDraft(("Practise “" + lesson.title + "” with me. Lesson goal: " + lesson.objective + (examples ? " Lesson examples: " + examples : "") + " Give me one short exercise.").slice(0, 700));
            setNotice(""); setError("");
            document.getElementById("unified-message")?.focus();
          }} /></details>}
          <details className="mt-4" open={context.kind !== "language"}><summary className="cursor-pointer text-sm font-semibold">Teaching options</summary>
          <div className="mt-2 flex flex-wrap gap-2" aria-label="Teaching modes">
            {modes.map(item => <button key={item.value} type="button" disabled={busy} aria-pressed={mode === item.value}
              onClick={() => { const next = parseLearningMode(item.value); if (next) {setMode(next); setNotice("");} }}
              className={"rounded-full border px-3 py-2 text-xs font-semibold " + (mode === item.value ? "border-violet-700 bg-violet-700 text-white" : "border-slate-200 text-slate-700")}>{item.label}</button>)}
          </div>
          </details>
          {opener && !history.length && !liveTurn && <div className="mt-4 rounded-xl bg-slate-100 p-4">
            <p className="text-xs font-bold text-violet-800">AI tutor</p>
            <p className="mt-1 text-lg font-semibold">{opener.line}</p>
            {opener.pronunciation && <p className="mt-1 text-sm">{opener.pronunciation}</p>}
            <details className="mt-2 text-sm"><summary className="cursor-pointer">English meaning</summary><p>{opener.meaning}</p></details>
            <div className="mt-3">
              <p className="mb-1 text-sm font-semibold">Listen to the AI tutor</p>
              <audio key={opener.audio} aria-label="Listen to the AI tutor’s greeting" controls preload="metadata" src={opener.audio} className="w-full max-w-xs" />
            </div>
          </div>}
          {(history.length > 0 || liveTurn) && <div className="mt-5 space-y-3">
            {history.map((message,index) => <div key={index} className={"rounded-xl p-4 text-sm leading-6 whitespace-pre-wrap break-words " + (message.role === "user" ? "bg-violet-700 text-white ml-6" : "bg-slate-100 mr-6")}>
              <p className="mb-1 text-xs font-bold">{message.role === "user" ? "You" : "AI tutor"}</p>{message.role === "assistant" ? <TutorReply text={message.content}/> : message.content}
              {message.role === "assistant" && <button type="button" className="mt-2 text-xs font-semibold text-violet-700" onClick={() => void copyAnswer(index, message.content)}>{copied === index ? "Copied" : "Copy answer"}</button>}
              {message.role === "assistant" && (voiceEnabled && (!voiceTurn || index === history.length - 1)
                ? <SpokenReply key={message.content} text={message.content} context={context} playOnLoad />
                : <DeviceReadAloud key={message.content} text={message.content} context={context} label={globalPilot?"Listen":"Listen to the AI tutor"} allowBrowserVoice={globalPilot} disabled={busy||dictating} />)}
            </div>)}
            {liveTurn && <div className="space-y-3">
              <div className="ml-6 whitespace-pre-wrap break-words rounded-xl bg-violet-700 p-4 text-sm text-white"><p className="mb-1 text-xs font-bold">You</p>{liveTurn.question}</div>
              <div className="mr-6 whitespace-pre-wrap break-words rounded-xl bg-slate-100 p-4 text-sm"><p className="mb-1 text-xs font-bold">AI tutor</p>{liveTurn.answer ? <TutorReply text={liveTurn.answer}/> : busy ? "Preparing your answer…" : "Generation stopped."}
                {liveTurn.answer && !busy && <button type="button" className="mt-2 block text-xs font-semibold text-violet-700" onClick={() => void copyAnswer(-1, liveTurn.answer)}>{copied === -1 ? "Copied" : "Copy answer"}</button>}
              </div>
            </div>}
            <div ref={conversationEnd}/>
            <button type="button" disabled={busy} onClick={() => {setLiveTurn(null);setCopied(null);setHistory([]);setDraft("");setError("");setNotice("");}} className="text-sm font-semibold text-violet-700">Start a new conversation</button>
          </div>}
          {globalPilot&&!liveEnabled?<div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><strong>Live AI is not active in this pilot.</strong> Use the guided lessons and marked practice above; real conversations and pronunciation feedback require separate activation.</div>:<form className="mt-5" onSubmit={event => {event.preventDefault(); void submit();}}>
            {globalPilot&&liveEnabled&&<CreditGateNotice cost={creditCost}/>}
            <label htmlFor="unified-message" className="sr-only">Your learning request</label>
            {globalPilot&&context.kind!=="language"&&<label className="mb-2 block text-xs font-semibold text-slate-700">Response detail<select value={depth} disabled={busy} onChange={e=>setDepth(e.target.value as "standard"|"deep")} className="ml-2 rounded border px-2 py-1 font-normal"><option value="standard">Standard · 1 credit</option><option value="deep">Detailed explanation · 2 credits</option></select></label>}
            <textarea id="unified-message" value={draft} disabled={busy} onChange={event => {setDraft(event.target.value); setNotice(""); setError("");}} maxLength={globalPilot?GLOBAL_CHAT_LIMITS.learnerChars:700} required
              placeholder="Type or speak your question…" className="min-h-28 w-full resize-y rounded-xl border border-slate-300 p-4 text-sm focus:border-violet-600 focus:outline-none focus:ring-1 focus:ring-violet-600"/>
            {globalPilot&&liveEnabled&&<VoiceDictation locale={voicePlan(context)?.locale??"en-GB"} disabled={busy||credit.blocked} onListeningChange={setDictating} onTranscript={text=>setDraft(prev=>(prev+" "+text).trim().slice(0,GLOBAL_CHAT_LIMITS.learnerChars))}/>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <button type="button" disabled={busy} onClick={() => {setDraft(starter(context));setNotice("");setError("");}} className="text-sm font-semibold text-violet-700 hover:underline">Try a sample request</button>
              {liveEnabled && busy && liveTurn && <button type="button" onClick={() => pending.current?.abort()} className="rounded-xl border border-violet-700 px-5 py-3 text-sm font-bold text-violet-700">Stop generation</button>}
              <button type="submit" disabled={busy || dictating || !draft.trim() || localMemoryEnabled || (globalPilot&&credit.blocked)} className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{busy ? "Working…" : localMemoryEnabled ? "AI chat disabled" : liveEnabled ? "Send" : "Validate request"}</button>
            </div>
          </form>}
          {context.kind === "language" && (canSendVoice ? <details key={contextKey(context)} className="mt-3 rounded-xl border border-violet-200 p-3" onToggle={event => setVoiceOpen(event.currentTarget.open)}>
            <summary className="cursor-pointer text-sm font-semibold text-violet-800">Use microphone</summary>
            {voiceOpen && <VoiceRecordingPreview context={context} voiceEnabled key={sessionVersion + ":" + contextKey(context)} disabled={busy||(globalPilot&&credit.blocked)} onSend={sendVoice} />}
          </details> : <p className="mt-3 text-sm text-slate-600">Use the microphone on your keyboard to dictate if your device supports it, then check the text before sending. Use Listen on a reply to hear a matching device or browser voice. Fountain Prep does not assess pronunciation from text.</p>)}
          <p className="mt-4 text-xs leading-5 text-slate-500">{localMemoryEnabled ? "Local memory pilot. Sign in to load saved assessments. AI chat and voice are disabled." : liveEnabled ? "Restricted AI preview. Replies may be inaccurate. Chat text is sent to the AI provider to generate replies and is not saved by this pilot. Practice history can be saved on this device. Audio review is available in the language pronunciation lab." : "Validation-only preview. No AI replies, voice generation or saved learner history."} Use fictional examples only; do not enter personal details.</p>
          {notice && <p role="status" className="mt-3 rounded-xl bg-violet-50 p-3 text-sm text-violet-900">{notice}</p>}
          {error && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
        </section>
        {context.kind !== "language" && <details className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-semibold">Study with an attachment</summary>
          <AttachmentPreview key={"attachment:"+sessionVersion+":"+contextKey(context)} context={context} enabled={visionEnabled} voiceEnabled={voiceEnabled} />
        </details>}
        <details className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
          <summary className="cursor-pointer font-semibold">Your learning activity</summary>
          <p className="mt-2 text-sm text-slate-600">{label(context)} · {activity?.sessions ?? 0} completed AI exchanges · {activity?.help ?? 0} requests for simpler explanations</p>
          <p className="mt-2 text-xs text-slate-500">{hostedMemoryEnabled ? "Saved hosted pilot activity when loaded. Not a measure of mastery." : localMemoryEnabled ? "Saved local pilot activity when signed in. Not a measure of mastery." : "Temporary preview activity only. Not saved to an account or a measure of mastery."}</p>
          <h3 className="mt-5 font-semibold">Starter diagnostic</h3>
          <p className="mt-1 text-sm text-slate-600">{savedMode && !pilotToken ? "Sign in to load saved assessment results." : summary.available ? summary.correct + " correct out of " + summary.attempted + " first attempts" : "Sample questions are not yet available for this subject."}</p>
          {!question && summary.available>0 && (!savedMode || pilotToken) && <p className="mt-3 text-sm font-medium">Sample knowledge check complete. {summary.needsReview>0?"Use your suggested learning plan to review missed concepts.":studyModules ? "Continue with the lessons and practice sets above." : "Continue with the lesson or practise with the AI tutor."}</p>}
          {question && (!savedMode || pilotToken) && <div className="mt-3 space-y-2">
            <p className="text-sm font-medium">{question.prompt}</p>
            {question.options.map(option=><button key={option.id} type="button" disabled={busy || (savedMode && !pilotToken)} className="block w-full rounded-lg border border-slate-200 p-3 text-left text-sm hover:border-violet-500" onClick={()=>{
              if(savedMode){void answerSaved(question.id,option.id);return;}
              const result=gradePractice(context,question.id,option.id);
              if(result){setEvidence(previous=>addEvidence(previous,result.evidence));setFeedback((result.evidence.correct?"Correct. ":"Not quite. ")+result.explanation);}
            }}>{option.text}</button>)}
          </div>}
          {feedback && <p role="status" className="mt-3 text-sm text-violet-900">{feedback}</p>}
          <p className="mt-3 text-xs text-slate-500">Original low-stakes sample questions, not official exams or proficiency scores.</p>
          {!savedMode && <button type="button" disabled={busy} onClick={()=>{setMemory(emptyMemory());setEvidence([]);setFeedback("");}} className="mt-3 text-sm text-violet-700 underline">Clear preview activity</button>}
        </details>
        <details className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
          <summary className="cursor-pointer font-semibold">Your suggested learning plan</summary>
          <p className="mt-1 text-xs text-slate-500">{hostedMemoryEnabled ? "Based on saved hosted sample activity. Not a validated proficiency assessment." : localMemoryEnabled ? "Based on saved local sample activity. Not a validated proficiency assessment." : "Based on temporary sample activity. Not a validated proficiency assessment."}</p>
          {plan.map((action,index)=><div key={action.kind+action.topic} className="mt-4 border-t border-slate-100 pt-3">
            <p className="text-sm font-semibold">{index+1}. {action.topic} · about {action.minutes} min</p>
            <p className="mt-1 text-sm text-slate-600">{action.reason}</p>
            <button type="button" disabled={busy} onClick={()=>{setMode(action.mode);setDraft(action.prompt);setNotice("");setError("");document.getElementById("unified-message")?.focus();}} className="mt-2 text-sm font-semibold text-violet-700 underline">{localMemoryEnabled ? "Prepare revision prompt (AI disabled)" : "Prepare learning request"}</button>
          </div>)}
        </details>
        {context.kind === "exam" ? <Link className="mt-4 inline-block text-sm font-semibold text-violet-800 underline" href={globalPilot ? "/global?learn=exam" : "/ai-tutor-preview"}>Guided exam demonstration</Link> : null}
        </>}
      </div>
    </main>
  );
}
