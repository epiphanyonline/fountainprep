"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Link from "next/link";
import {BriefcaseBusiness,ChevronRight,Download,MessageCircle,Video,VideoOff,StopCircle} from "lucide-react";
import AnimatedAvatar from "./AnimatedAvatar";
import {useGlobalProgress} from "./ProgressProvider";
import {interviewTopic,parseInterviewFeedback,parseInterviewOpening,interviewHistory,interviewReport} from "./interviewFeedback";
import {requestPrivateChat} from "./privateChatClient";
import {CreditGateNotice,useCreditGate} from "./CreditAccessProvider";
import PrivateTopicChat,{downloadPracticeNotes} from "./PrivateTopicChat";
import VoiceDictation from "./VoiceDictation";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import {onVoiceFocus,takeVoiceFocus} from "@/features/ai-tutor/voiceInteraction";
import {chooseDeviceVoice} from "@/features/ai-tutor/deviceVoiceSelection";
import type {TutorChatMessage} from "@/features/ai-tutor/conversationBoundary";
import TutorReply from "@/features/ai-tutor/TutorReply";
import {interviewCareers,interviewCareerGroups,customCareerId} from "./interviewCareers";
import {interviewPool,roleInterviewBank,competencyInterviewBank} from "./interviewBank";
const context={kind:"general",subject:"professional-education"} as const;
const criteria=["Answered directly","Explained my approach","Used a concrete example","Explained the outcome"];
const primary="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:opacity-40";
const secondary="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-violet-400 disabled:opacity-40";

export default function InterviewCentre({liveEnabled=false}:{liveEnabled?:boolean}){
 const cloud=useGlobalProgress();
 const credit=useCreditGate(1);
 const [tab,setTab]=useState<"mock"|"coach">("mock"),[coachOpened,setCoachOpened]=useState(false),[role,setRole]=useState(0),[mode,setMode]=useState("mixed"),[level,setLevel]=useState("foundation"),[length,setLength]=useState(5),[jobFocus,setJobFocus]=useState(""),[custom,setCustom]=useState("");
 const [ai,setAI]=useState(liveEnabled),[autoSpeak,setAutoSpeak]=useState(true),[started,setStarted]=useState(false),[session,setSession]=useState<string[]>([]),[index,setIndex]=useState(0);
 const [answers,setAnswers]=useState<string[]>([]),[reviews,setReviews]=useState<Record<number,string>>({}),[generated,setGenerated]=useState<Record<number,boolean>>({}),[checks,setChecks]=useState<Record<string,boolean>>({}),[history,setHistory]=useState<TutorChatMessage[]>([]);
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[speaking,setSpeaking]=useState(false),[listening,setListening]=useState(false),[camera,setCamera]=useState(false),[cameraPending,setCameraPending]=useState(false);
 const voiceOwner=useRef({}),request=useRef<AbortController|null>(null),prior=useRef<string[]>([]),mounted=useRef(true),video=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),cameraGeneration=useRef(0),utterance=useRef<SpeechSynthesisUtterance|null>(null);
 useEffect(()=>{
  mounted.current=true;const value=new URLSearchParams(window.location.search).get("role");
  if(value!==null&&/^\d+$/.test(value)&&Number(value)<interviewCareers.length)setRole(Number(value));
  if("speechSynthesis" in window)window.speechSynthesis.getVoices();
  const unsubscribeVoice=onVoiceFocus(voiceOwner.current,()=>{if(utterance.current)stopVoice();});
  return()=>{unsubscribeVoice();mounted.current=false;request.current?.abort();cameraGeneration.current++;stream.current?.getTracks().forEach(t=>t.stop());if(utterance.current&&"speechSynthesis" in window)window.speechSynthesis.cancel();};
 },[]);
 useEffect(()=>{if(camera&&video.current)video.current.srcObject=stream.current;},[camera,tab,started,index]);
 const pool=interviewPool(role,mode,level==="experienced"),guides=new Map([...roleInterviewBank(role),...competencyInterviewBank]),finished=started&&index>=session.length;
 const guidance=(q:string)=>guides.get(q)??"Answer directly; explain the relevant role-specific approach and give a concrete fictional example. Review the feedback if you requested it.";
 function stopVoice(){if("speechSynthesis" in window)window.speechSynthesis.cancel();utterance.current=null;setSpeaking(false);}
 function readLocal(question:string){
  if(!autoSpeak||!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined")return;
  stopVoice();const voice=chooseDeviceVoice(window.speechSynthesis.getVoices(),"en-GB");
  if(!voice)return; // The manual reader below offers explicit consent for browser-service voices.
  const u=new SpeechSynthesisUtterance(question);u.voice=voice;u.lang=voice.lang;u.rate=0.91;
  u.onend=u.onerror=()=>{if(utterance.current===u){utterance.current=null;if(mounted.current)setSpeaking(false);}};
  takeVoiceFocus(voiceOwner.current);utterance.current=u;setSpeaking(true);window.speechSynthesis.speak(u);
 }
 const stopCamera=useCallback(()=>{cameraGeneration.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;setCamera(false);setCameraPending(false);},[]);
 async function toggleCamera(){if(camera){stopCamera();return;}if(cameraPending)return;const gen=++cameraGeneration.current;setCameraPending(true);setError("");try{const s=await navigator.mediaDevices.getUserMedia({video:true,audio:false});if(!mounted.current||gen!==cameraGeneration.current){s.getTracks().forEach(t=>t.stop());return;}stream.current=s;setCamera(true);}catch{if(mounted.current&&gen===cameraGeneration.current)setError("Camera unavailable. You can continue without it.");}finally{if(mounted.current&&gen===cameraGeneration.current)setCameraPending(false);}}
 function switchTab(next:"mock"|"coach"){if(busy||listening)return;stopVoice();stopCamera();if(next==="coach")setCoachOpened(true);setTab(next);}
 function shuffle<T>(items:readonly T[]){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
 async function start(){
  if(request.current||busy||(ai&&liveEnabled&&!custom.trim()&&credit.blocked))return;if(role===customCareerId&&!jobFocus.trim()){setError("Enter your target job title to personalise the interview.");return;}setError("");setIndex(0);setAnswers([]);setReviews({});setChecks({});setHistory([]);setGenerated({});
  const fresh=pool.filter(([q])=>!prior.current.includes(q)),old=pool.filter(([q])=>prior.current.includes(q));
  const selected=[...shuffle(fresh),...shuffle(old)].slice(0,Math.min(pool.length,length)).map(([q])=>q);
  if(custom.trim())selected[0]=custom.trim();
  else if(ai&&liveEnabled){
   const controller=new AbortController();request.current=controller;setBusy(true);
   try{
    const content=JSON.stringify({targetRole:jobFocus.trim()||interviewCareers[role].name,experience:level,interviewType:mode,previousQuestions:prior.current.slice(-6)});
    const reply=await requestPrivateChat({context,mode:"practise",topic:interviewTopic(role,"opening"),messages:[{role:"user",content}],signal:controller.signal});
    controller.signal.throwIfAborted();
    const question=parseInterviewOpening(reply);if(!question)throw Error("The generated opening question was unavailable. Starting with a guided question instead.");
    selected[0]=question;const duplicate=selected.findIndex((q,i)=>i>0&&q===question);if(duplicate>=0){const replacement=pool.find(([q])=>!selected.includes(q))?.[0];if(replacement)selected[duplicate]=replacement;else selected.splice(duplicate,1);}setGenerated({0:true});
   }catch(e){if(!mounted.current||controller.signal.aborted)return;setError((e instanceof Error?e.message:"Live question unavailable.")+" You can continue with guided practice.");}
   finally{await credit.refresh();if(request.current===controller){request.current=null;if(mounted.current)setBusy(false);}}
  }
  if(!mounted.current)return;setSession(selected);setStarted(true);prior.current=[...prior.current,...selected].slice(-70);readLocal(selected[0]);
 }
 function setAnswer(text:string){setAnswers(prev=>{const next=[...prev];next[index]=text.slice(0,2600);return next;});}
 function appendAnswer(text:string){setAnswers(prev=>{const next=[...prev];next[index]=((next[index]??"")+" "+text).trim().slice(0,2600);return next;});}
 async function reviewAnswer(){
  if(!liveEnabled||!ai||credit.blocked||request.current||reviews[index]||!answers[index]?.trim()||listening)return;
  stopVoice();const i=index,controller=new AbortController();request.current=controller;setBusy(true);setError("");
  try{
   const content=JSON.stringify({question:session[i],answer:answers[i].trim(),targetRole:jobFocus.trim()||interviewCareers[role].name,experience:level,interviewType:mode});
   const messages=interviewHistory(history,content);
   const reply=await requestPrivateChat({context,mode:"practise",topic:interviewTopic(role,i===session.length-1),messages,signal:controller.signal});
   controller.signal.throwIfAborted();if(!mounted.current||request.current!==controller)return;
   const parsed=parseInterviewFeedback(reply);setReviews(prev=>({...prev,[i]:parsed.feedback}));
   setHistory(prev=>[...prev,{role:"user",content},{role:"assistant",content:reply}].slice(-16) as TutorChatMessage[]);
   if(parsed.question&&i+1<session.length&&!session.includes(parsed.question)&&!prior.current.includes(parsed.question)){
    setSession(prev=>prev.map((q,j)=>j===i+1?parsed.question!:q));setGenerated(prev=>({...prev,[i+1]:true}));prior.current=[...prior.current,parsed.question].slice(-70);
   }
  }catch(err){if(mounted.current&&!controller.signal.aborted)setError(err instanceof Error?err.message:"AI feedback unavailable.");}
  finally{await credit.refresh();if(request.current===controller){request.current=null;if(mounted.current)setBusy(false);}}
 }
 function advance(){if(busy||listening)return;stopVoice();if(index+1===session.length){stopCamera();cloud?.record({scope:"interview:"+role,item:"self-assessment",correct:Object.values(checks).filter(Boolean).length,total:session.length*criteria.length});}else readLocal(session[index+1]);setIndex(i=>i+1);}
 function reset(){if(listening||busy)return;stopVoice();stopCamera();setStarted(false);setSession([]);setAnswers([]);setReviews({});setChecks({});setHistory([]);setGenerated({});setIndex(0);setError("");}
 function retry(){if(!window.confirm("Retry the same questions? Save your current review first if needed."))return;stopVoice();setAnswers([]);setReviews({});setChecks({});setHistory([]);setIndex(0);setError("");readLocal(session[0]);}
 function finishEarly(){if(window.confirm("End this interview and review your answers so far?")){stopVoice();stopCamera();setIndex(session.length);}}
 const save=()=>downloadPracticeNotes("fountainprep-interview-practice.txt",interviewReport(interviewCareers[role].name+(jobFocus?" · "+jobFocus:""),session,answers,reviews,guidance));
 return <main className="mx-auto max-w-4xl px-4 py-5 text-slate-900 sm:px-6">
  <Link href="/global" className="text-sm font-semibold text-violet-800">← All learning centres</Link>
  <div className="mb-4 mt-3"><h1 className="text-2xl font-bold tracking-tight">Job Interview Preparation</h1><p className="mt-1 text-sm text-slate-600">Practise an interview, get targeted feedback, or ask your own career-preparation questions.</p></div>
  <div className="mb-4 flex gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1" aria-label="Interview preparation modes">
   <button type="button" aria-pressed={tab==="mock"} disabled={busy||listening} onClick={()=>switchTab("mock")} className={"flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold "+(tab==="mock"?"bg-white text-violet-800 shadow-sm":"text-slate-600")}><BriefcaseBusiness size={17}/>Mock interview</button>
   <button type="button" aria-pressed={tab==="coach"} disabled={busy||listening} onClick={()=>switchTab("coach")} className={"flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold "+(tab==="coach"?"bg-white text-violet-800 shadow-sm":"text-slate-600")}><MessageCircle size={17}/>Ask an interview question</button>
  </div>
  {coachOpened&&<div hidden={tab!=="coach"}><div className="mb-3 rounded-xl border border-slate-200 bg-white p-3"><label className="text-xs font-semibold text-slate-600">Job field<select value={role} disabled={started} onChange={e=>{setRole(+e.target.value);setJobFocus("");}} className="mt-1 block w-full">{interviewCareerGroups.map(group=><optgroup key={group.group} label={group.group}>{group.careers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}</select></label>{started&&<p className="mt-1 text-xs text-slate-500">Field locked to the current mock interview.</p>}<label className="mt-2 block text-xs font-semibold text-slate-600">{role===customCareerId?"Your target job title (required)":"Specific job title (optional)"}<input value={jobFocus} maxLength={160} disabled={started} onChange={e=>setJobFocus(e.target.value)} placeholder="e.g. respiratory physiotherapist" className="mt-1 block w-full"/></label></div>{role===customCareerId&&!jobFocus.trim()?<p className="text-sm text-slate-600">Enter a job title to open your interview coach.</p>:<PrivateTopicChat key={role+":"+jobFocus} title={interviewCareers[role].name+" interview coach"} context={context} topic={interviewTopic(role,"coach")} roleFocus={jobFocus.trim()||interviewCareers[role].name} suggestions={["What questions are common in this role?","How should I structure a strong answer?","Help me prepare a STAR example.","What should I ask the interviewer?"]} liveEnabled={liveEnabled} active={tab==="coach"} voice/>}</div>}
  <div hidden={tab!=="mock"}>
  {!started?<section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
   <h2 className="font-semibold">Set up your interview</h2>
   <div className="mt-3 grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Job field<select disabled={busy} value={role} onChange={e=>{setRole(+e.target.value);setJobFocus("");}} className="mt-1 block w-full">{interviewCareerGroups.map(group=><optgroup key={group.group} label={group.group}>{group.careers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}</select></label>
   <label className="text-sm font-medium">Interview type<select disabled={busy} value={mode} onChange={e=>setMode(e.target.value)} className="mt-1 block w-full"><option value="mixed">Mixed</option><option value="technical">Role-specific / technical</option><option value="competency">Competency / behavioural</option></select></label>
   <label className="text-sm font-medium">Experience<select disabled={busy} value={level} onChange={e=>setLevel(e.target.value)} className="mt-1 block w-full"><option value="foundation">Entry / junior</option><option value="experienced">Experienced</option></select></label>
   <label className="text-sm font-medium">Number of questions<select disabled={busy} value={length>=pool.length?40:length} onChange={e=>setLength(+e.target.value)} className="mt-1 block w-full">{[5,10,20].filter(n=>n<pool.length).map(n=><option key={n} value={n}>{n}</option>)}<option value={40}>All available ({pool.length})</option></select></label></div>
   <label className="mt-3 block text-sm font-medium">{role===customCareerId?"Your target job title":"Specific job title or focus"} <span className="text-xs font-normal text-slate-500">{role===customCareerId?"(required)":"(optional)"}</span><input value={jobFocus} disabled={busy} maxLength={140} onChange={e=>setJobFocus(e.target.value)} placeholder="e.g. Finance officer, junior SQL analyst" className="mt-1 block w-full"/></label>
   {role===customCareerId&&<p className="mt-2 text-xs text-slate-600">AI can personalise questions for your exact job title. Without AI feedback, this path uses general competency practice.</p>}
   <details className="mt-3 rounded-lg border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-semibold text-violet-800">Practise a question of my own</summary><label className="mt-2 block text-sm">Opening question<textarea disabled={busy} rows={2} maxLength={250} value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Paste or type the interview question you want to practise." className="mt-1 block w-full"/></label></details>
   <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">{liveEnabled&&<label className="flex items-start gap-2 text-sm"><input disabled={busy} type="checkbox" checked={ai} onChange={e=>setAI(e.target.checked)}/><span><strong>Adaptive AI feedback and follow-up questions</strong><span className="block text-xs font-normal text-slate-500">New question and review each use 1 credit; guided practice is free.</span></span></label>}
   <label className="flex items-start gap-2 text-sm"><input disabled={busy} type="checkbox" checked={autoSpeak} onChange={e=>setAutoSpeak(e.target.checked)}/><span>Automatically read questions aloud when a device voice is available</span></label></div>
   {ai&&liveEnabled&&<><CreditGateNotice cost={1}/>{credit.blocked&&<button type="button" disabled={busy} onClick={()=>setAI(false)} className={secondary}>Continue with free guided practice</button>}</>}<div className="mt-4 flex flex-wrap items-center justify-between gap-2"><div className="text-xs text-slate-500">{pool.length} {role===customCareerId?"general competency":"original guided"} questions · fresh selection each attempt</div><button disabled={busy||(role===customCareerId&&!jobFocus.trim())||(ai&&liveEnabled&&!custom.trim()&&credit.blocked)} onClick={()=>void start()} className={primary}>{busy?"Preparing interview…":ai&&liveEnabled&&!custom.trim()?"Start interview · 1 credit":"Start interview"}<ChevronRight size={16}/></button>{busy&&<button type="button" onClick={()=>request.current?.abort()} className={secondary}>Cancel</button>}</div>
  </section>:finished?<section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-lg">Interview review</h2><p className="text-xs text-slate-500">{answers.filter(a=>a?.trim()).length} answered · {Object.keys(reviews).length} AI reviews</p></div><button onClick={save} className={secondary}><Download size={16}/>Save preparation notes</button></div>
   <div className="mt-3 divide-y divide-slate-100">{session.map((q,i)=><article key={i} className="py-3"><h3 className="font-semibold text-sm">{i+1}. {q}</h3><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{answers[i]||"Not answered"}</p><div className="mt-2 rounded-lg bg-slate-50 p-3 text-sm"><strong className="text-xs">{reviews[i]?"AI feedback":"Suggested approach"}</strong>{reviews[i]?<TutorReply text={reviews[i]}/>:<p className="mt-1">{guidance(q)}</p>}</div></article>)}</div><div className="mt-3 flex flex-wrap gap-2"><button onClick={reset} className={primary}>Practise again</button><button onClick={retry} className={secondary}>Retry these questions</button><button onClick={()=>switchTab("coach")} className={secondary}>Ask a follow-up question</button></div><p className="mt-3 text-xs text-slate-500">Preparation notes download to your device; not stored as account chat history.</p>
  </section>:<section className="space-y-3">
   <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-900 p-3 text-white">
    <div className="flex items-center gap-3"><AnimatedAvatar size={52} speaking={speaking} thinking={busy}/><div><p className="text-sm font-semibold">Practice interviewer</p><p className="text-xs text-slate-300">{busy?"Reviewing…":speaking?"Speaking":listening?"Listening to your answer":generated[index]?"Live AI-generated question":custom.trim()&&index===0?"Your question":"Guided practice question"}</p></div></div>
    <button disabled={cameraPending} onClick={()=>void toggleCamera()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 px-2.5 py-2 text-xs font-medium text-white">{camera?<VideoOff size={16}/>:<Video size={16}/>} {camera?"Camera off":cameraPending?"Requesting…":"Camera preview"}</button>
   </div>{camera&&<video ref={video} autoPlay muted playsInline className="max-h-36 rounded-xl bg-slate-900 object-contain"/>}
   <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600"><span>{interviewCareers[role].name}</span><span>Question {index+1} / {session.length}</span></div><progress className="mt-2 h-1.5 w-full accent-violet-700" value={index+1} max={session.length} aria-label="Interview progress"/>
    <h2 className="mt-3 text-lg font-bold leading-snug">{session[index]}</h2>
    {speaking?<button onClick={stopVoice} className={secondary+" mt-2"}><StopCircle size={15}/>Stop reading</button>:<DeviceReadAloud key={index+":"+session[index]} text={session[index]} context={{kind:"general",subject:"english"}} allowBrowserVoice label="Read question aloud"/>}
    <label className="mt-4 block text-sm font-semibold">Your answer<textarea aria-label="Your answer" rows={5} maxLength={2600} value={answers[index]??""} disabled={busy||!!reviews[index]} onChange={e=>setAnswer(e.target.value)} placeholder="Speak or type your answer. Review the transcript before submitting." className="mt-1 w-full"/></label>
    {!reviews[index]&&<VoiceDictation key={index+":"+tab} disabled={busy||tab!=="mock"} onStart={stopVoice} onListeningChange={setListening} onTranscript={appendAnswer}/>}
    {liveEnabled&&ai&&!reviews[index]&&<><CreditGateNotice cost={1}/><div className="mt-3 flex flex-wrap gap-2"><button onClick={()=>void reviewAnswer()} disabled={busy||listening||!answers[index]?.trim()||credit.blocked} className={primary}>{busy?"Reviewing…":"Submit answer · 1 credit"}</button>{busy&&<button onClick={()=>request.current?.abort()} className={secondary}>Cancel</button>}</div></>}
    {!!reviews[index]&&<div className="mt-3 rounded-lg border border-violet-100 bg-violet-50 p-3 text-sm"><h3 className="mb-1 font-semibold">Interview feedback</h3><TutorReply text={reviews[index]}/>{index+1<session.length&&<p className="mt-2 text-xs text-slate-600">{generated[index+1]?"The next question has been generated from your interview.":"Continue with another guided question."}</p>}</div>}
    {role===customCareerId&&<p className="mt-2 text-xs text-slate-600">AI can personalise questions for your exact job title. Without AI feedback, this path uses general competency practice.</p>}
   <details className="mt-3 rounded-lg border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-semibold text-slate-700">Self-review &amp; model approach</summary><p className="mt-2 text-sm">{guidance(session[index])}</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{criteria.map((c,i)=><label className="flex items-center gap-2 text-sm" key={c}><input type="checkbox" checked={!!checks[index+":"+i]} onChange={e=>setChecks(prev=>({...prev,[index+":"+i]:e.target.checked}))}/>{c}</label>)}</div></details>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><button disabled={busy||listening} onClick={finishEarly} className="text-sm font-semibold text-slate-600 underline">End &amp; review</button><button disabled={busy||listening} onClick={advance} className={reviews[index]||!ai?primary:secondary}>{index+1===session.length?"Finish interview":reviews[index]||!ai?"Next question":"Next without AI feedback"}<ChevronRight size={16}/></button></div>
   </div>
  </section>}
  </div>
  {error&&<p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
  <p className="mt-4 text-xs leading-relaxed text-slate-500">Practice only, not a hiring assessment. Camera preview is local. AI feedback reviews submitted text, not vocal delivery. Use fictional examples; save notes if you want to revisit them.</p>
 </main>;
}
