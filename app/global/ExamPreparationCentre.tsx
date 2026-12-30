"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,BookOpen,ChevronRight,ClipboardCheck,MessageCircle,Timer} from "lucide-react";
import ExamMockCentre from "./ExamMockCentre";
import ExamStudyPanel from "./exam/ExamStudyPanel";
import ExamPracticePanel from "./exam/ExamPracticePanel";
import ExamCoach from "./exam/ExamCoach";
import IeltsWrittenPractice from "./exam/IeltsWrittenPractice";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import {COUNTRIES,examsForCountry,examSubjects,regionalExam,isRegionalExam,validCountry,examName,isIelts,subjectName,validExam,validExamSubject,validSchoolSubject,type CountryFilter,type ExamId,type ExamSubject,type SchoolSubject,type IeltsSkill} from "./exam/catalogue";
import {regionalExamModules,regionalExamBank} from "./exam/regionalBank";
import {schoolBank,schoolModules} from "./exam/schoolBank";
import {ieltsStudy} from "./exam/ieltsStudy";
import {longIeltsReading,longIeltsListening} from "./exam/ieltsLongPaper";
import type {MockQuestion} from "./mockBank";
import {displayedCorrect} from "./exam/scoring";
import {useGlobalProgress} from "./ProgressProvider";
import type {ProgressResult} from "./progressContract";
type View="overview"|"study"|"practice"|"mock"|"coach";
const activities=[
 ["study","Study topics","Learn with explanations and worked examples",BookOpen],
 ["practice","Practice questions","Answer questions and get instant feedback",ClipboardCheck],
 ["mock","Mock exams","Timed papers and answer review",Timer],
 ["coach","Ask an exam question","Personalised, conversational exam coaching",MessageCircle],
] as const;
interface Props{liveEnabled?:boolean;initialBoard?:string;initialSubject?:string;initialView?:string;initialTopic?:string;initialCountry?:string}
export default function ExamPreparationCentre({liveEnabled=false,initialBoard,initialSubject,initialView,initialTopic,initialCountry}:Props){
 const [country,setCountry]=useState<CountryFilter>(validCountry(initialCountry)?initialCountry:"all");
 const [board,setBoard]=useState<ExamId|null>(validExam(initialBoard)?initialBoard:null);
 const [subject,setSubject]=useState<ExamSubject|null>(validExam(initialBoard)&&validExamSubject(initialBoard,initialSubject)?initialSubject:null);
 const [view,setView]=useState<View>(activities.some(a=>a[0]===initialView)?initialView as View:"overview");
 const [active,setActive]=useState(false),[topic,setTopic]=useState("all"),[coachDraft,setCoachDraft]=useState(initialTopic?"Teach me "+initialTopic.slice(0,140)+".":""),[coachSubject,setCoachSubject]=useState<ExamSubject|null>(null),[returnView,setReturnView]=useState<"study"|"practice"|"mock"|null>(null),[coachVersion,setCoachVersion]=useState(0),[sessionResults,setSessionResults]=useState<ProgressResult[]>([]);
 const cloud=useGlobalProgress();
 const allowExit=()=>!active||window.confirm("Leave this attempt? Unsaved answers and the timer will be lost.");
 function reset(nextBoard:ExamId|null,nextSubject:ExamSubject|null){if(!allowExit())return;setBoard(nextBoard);setSubject(nextSubject);setView("overview");setTopic("all");setActive(false);setReturnView(null);setCoachSubject(null);setCoachDraft("");}
 function changeView(next:View){if(next!==view&&!allowExit())return;setActive(false);setView(next);setReturnView(null);setCoachSubject(null);setCoachDraft("");}
 function openCoach(message:string,actualSubject?:ExamSubject){setCoachDraft(message);setCoachSubject(actualSubject??subject);setCoachVersion(v=>v+1);setReturnView(view==="study"||view==="practice"||view==="mock"?view:null);setView("coach");}
 function returnFromCoach(){setView(returnView??"overview");setReturnView(null);setCoachDraft("");setCoachSubject(null);}
 useEffect(()=>{if(!active)return;const handler=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",handler);return()=>window.removeEventListener("beforeunload",handler);},[active]);
 const data=useMemo(()=>{
  if(!board||!subject)return {modules:[],bank:[] as MockQuestion[],passages:undefined};
  if(isIelts(board)){
   const skill=subject as IeltsSkill,paper=skill==="reading"?longIeltsReading(board==="ielts-academic"?"academic":"general"):skill==="listening"?longIeltsListening():null;
   return {modules:ieltsStudy(skill),bank:paper?.questions??[],passages:paper?.passages};
  }
  if(isRegionalExam(board))return {modules:regionalExamModules(board,subject),bank:regionalExamBank(board,subject),passages:undefined};
  return {modules:schoolModules(board,subject as SchoolSubject),bank:schoolBank(subject as SchoolSubject),passages:undefined};
 },[board,subject]);
 const scope="exam-centre:"+board+":"+subject;
 const record=useCallback((r:ProgressResult)=>{setSessionResults(prev=>[r,...prev.filter(x=>x.scope!==r.scope||x.item!==r.item)]);},[]);
 function onPracticeComplete(item:string,correct:number,total:number){const result={scope,item:item.startsWith("Reading ")||item.startsWith("Listening ")?item.toLowerCase().replace(" ","-"):item,correct,total};record(result);cloud?.record(result);}
 const onMockComplete=useCallback((correct:number,total:number)=>record({scope,item:"latest-mock",correct,total}),[scope,record]);
 const results=[...sessionResults,...(cloud?.results??[])].filter(r=>r.scope===scope);
 const latest=results[0];
 const currentCoachSubject=coachSubject??subject;
 const askQuestion=(q:MockQuestion)=>{const actual=board==="jamb"&&validSchoolSubject(q.section)?q.section:subject??undefined;openCoach("Explain this question step by step:\n"+q.prompt+"\nCorrect answer: "+displayedCorrect(q)+(q.explanation?"\nMy practice explanation: "+q.explanation:""),actual);};
 const visible=(v:View)=>view===v||view==="coach"&&returnView===v;
 const heading=board?examName(board):"Exam Preparation Centre";
 const options=board?examSubjects(board):[];
 const regional=board?regionalExam(board):undefined;
 const catalogue=examsForCountry(country);
 return <main className="min-h-screen bg-[#f5f3fa] px-3 py-5 text-slate-900 sm:px-6 sm:py-8"><div className="mx-auto max-w-3xl">
  {!board?<><Link href="/global" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-800"><ArrowLeft size={16}/>All learning centres</Link><h1 className="mt-4 text-3xl font-bold tracking-tight">Exam Preparation Centre</h1><p className="mt-2 text-slate-600">Choose the exam you are preparing for.</p>
  <section className="mt-4 rounded-xl border border-violet-100 bg-white p-3 sm:p-4"><label htmlFor="exam-country" className="block text-sm font-semibold text-slate-800">Country or region</label><select id="exam-country" value={country} onChange={e=>{if(validCountry(e.target.value))setCountry(e.target.value);}} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-medium text-slate-900 focus:ring-2 focus:ring-violet-600">{COUNTRIES.map(([id,label])=><option value={id} key={id}>{label}</option>)}</select><div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"><span aria-live="polite">{catalogue.length} {catalogue.length===1?"exam":"exams"}{country!=="all"&&country!=="international"?" · Includes international qualifications":""}</span>{country!=="all"&&<button onClick={()=>setCountry("all")} className="font-semibold text-violet-800 underline">View all exams</button>}</div></section>
  <div className="mt-4 grid gap-3 sm:grid-cols-2">{catalogue.map(e=><button key={e.id} onClick={()=>reset(e.id,null)} className="flex w-full items-center justify-between gap-3 rounded-xl border border-violet-100 bg-white p-4 text-left shadow-sm hover:border-violet-400 focus-visible:ring-2 focus-visible:ring-violet-600"><div><h2 className="text-base font-bold sm:text-lg">{e.name}</h2><p className="mt-1 text-sm text-slate-600">{e.description}</p><p className="mt-1 text-xs font-medium text-violet-800">{e.region}</p></div><ChevronRight size={20} className="shrink-0 text-violet-700" aria-hidden="true"/></button>)}</div><p className="mt-5 text-xs leading-relaxed text-slate-500">Original learning and practice material; not official past papers or an examination-board endorsed service. Coverage varies by qualification.</p></>:<>
  <button onClick={()=>reset(null,null)} className="inline-flex items-center gap-2 text-sm font-semibold text-violet-800"><ArrowLeft size={16}/>All exams</button>
  <header className="mt-3 rounded-2xl bg-gradient-to-br from-violet-950 to-violet-700 p-5 text-white sm:p-6"><h1 className="text-2xl font-bold sm:text-3xl">{heading}</h1><p className="mt-1 text-sm text-violet-100">{subject?subjectName(subject,board):isIelts(board)?"Choose a skill to get started":"Choose a subject to get started"}</p></header>
  {regional&&<p className="mt-3 rounded-lg border border-violet-100 bg-white px-3 py-2 text-xs leading-relaxed text-slate-600">{regional.scope}</p>}
  {!subject?<section className="mt-4"><h2 className="mb-3 text-lg font-semibold">{isIelts(board)?"Select your skill":"Select your subject"}</h2><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{options.map(([s,label])=><button onClick={()=>reset(board,s)} key={s} className="flex items-center justify-between gap-2 rounded-xl border border-violet-100 bg-white p-4 text-left font-semibold shadow-sm">{s==="english"&&board==="jamb"?"Use of English":label}<ChevronRight size={18} className="shrink-0 text-violet-700"/></button>)}</div>{board==="jamb"&&<p className="mt-3 text-sm text-slate-600">Full mock exams allow you to choose your own three elective subjects.</p>}</section>:<>
   <div className="my-4 flex flex-wrap items-center justify-between gap-2"><button onClick={()=>reset(board,null)} className="rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm font-semibold text-violet-800">Change {isIelts(board)?"skill":"subject"}</button>{view!=="overview"&&<button onClick={()=>changeView("overview")} className="rounded-lg px-2 py-2 text-sm font-semibold text-violet-800">Exam dashboard</button>}</div>
   {view==="overview"?<><div className="space-y-3">{activities.map(([v,label,desc,Icon])=><button key={v} onClick={()=>changeView(v)} className="flex w-full items-center gap-3 rounded-2xl border border-violet-100 bg-white p-4 text-left shadow-sm hover:border-violet-400"><span className="rounded-xl bg-violet-100 p-3 text-violet-800"><Icon size={23}/></span><div className="min-w-0 flex-1"><h2 className="font-bold">{regional&&v==="mock"?"Timed practice papers":regional&&v==="coach"?"Ask an exam question":label}</h2><p className="mt-0.5 text-sm text-slate-600">{regional&&v==="mock"?"Timed topic-based questions and answer review":desc}</p></div><ChevronRight size={20} className="shrink-0 text-violet-700"/></button>)}</div><section className="mt-5 rounded-xl border border-violet-100 bg-white p-4"><h2 className="font-bold">Your progress</h2><p className="mt-1 text-sm text-slate-600">{latest?"Latest completed practice: "+latest.correct+"/"+latest.total:"Start a practice session or mock to see your results."}</p><p className="mt-1 text-xs text-slate-500">{data.modules.length} guided topics{data.bank.length?" · "+data.bank.length+" original questions":""}. {cloud?.enabled?"Account progress sync is enabled.":"Practice results stay in this session unless account progress is enabled."}</p></section></>:<div className="space-y-3">
   {visible("study")&&<div hidden={view!=="study"}><ExamStudyPanel key={scope} modules={data.modules} results={results} onPractise={id=>{setTopic(id);changeView("practice");}} onAsk={liveEnabled?openCoach:undefined}/></div>}
   {visible("practice")&&<div hidden={view!=="practice"}>{subject==="writing"||subject==="speaking"?<IeltsWrittenPractice key={scope} board={board} skill={subject} liveEnabled={liveEnabled} onActiveChange={setActive}/>:<ExamPracticePanel key={scope} modules={data.modules} bank={data.bank} initialTopic={topic} onActiveChange={setActive} onComplete={onPracticeComplete} onAsk={liveEnabled?askQuestion:undefined} passages={data.passages} renderPassage={subject==="listening"?(p,n)=><><DeviceReadAloud key={n} text={p.text} context={{kind:"general",subject:"english"}} label="Play listening passage"/><details className="mt-2"><summary className="text-xs">Review transcript</summary><p className="mt-2">{p.text}</p></details></>:undefined}/>}</div>}
   {visible("mock")&&<div hidden={view!=="mock"}><ExamMockCentre key={scope} board={board} subject={subject} liveEnabled={liveEnabled} onActiveChange={setActive} onComplete={onMockComplete} onAsk={liveEnabled?askQuestion:undefined}/></div>}
   {view==="coach"&&currentCoachSubject&&<><ExamCoach key={scope+":"+coachVersion} exam={board} subject={currentCoachSubject} topics={currentCoachSubject===subject?data.modules.map(m=>m.title):validSchoolSubject(currentCoachSubject)?schoolModules(board,currentCoachSubject).map(m=>m.title):[]} initialQuestion={coachDraft} liveEnabled={liveEnabled} onExit={returnFromCoach}/>{returnView&&<button onClick={returnFromCoach} className="w-full rounded-xl border border-violet-200 bg-white p-3 text-sm font-semibold text-violet-800">Return to {returnView==="mock"?"mock results":returnView==="study"?"study topics":"practice questions"}</button>}</>}
   </div>}
   <details className="mt-5 rounded-xl border border-violet-100 bg-white p-3 text-xs text-slate-600"><summary className="cursor-pointer font-semibold text-slate-700">About this exam preparation</summary><p className="mt-2 leading-relaxed">Original materials and AI coaching for independent learning. This is not an official examination, a complete verified board syllabus, or certified grading. Paper sets can share questions. The AI tutor can make mistakes. Do not enter personal information. {isIelts(board)?"Listening uses device voices; speaking text review cannot assess pronunciation.":subject==="literature"?"Literature focuses on unseen texts and skills, not prescribed set-text coverage.":""} Independent practice does not use AI credits; AI assistance may use credits.</p></details>
  </>}
  </>}
 </div></main>;
}
