"use client";
import {useState,useCallback} from "react";
import FullMock from "./FullMock";
import WrittenMock from "./WrittenMock";
import type {MockQuestion} from "./mockBank";
import {ieltsReading,ieltsListening} from "./ieltsMockBank";
import {JAMB_ELECTIVES,JAMB_PRESETS,validElectives,isIelts,isRegionalExam,subjectName,type ExamId,type ExamSubject,type JambElective,type SchoolSubject} from "./exam/catalogue";
import {regionalPaper} from "./exam/regionalBank";
import {jambCustomPaper,selectPaper,schoolWritten} from "./exam/schoolBank";
import {longIeltsReading,longIeltsListening} from "./exam/ieltsLongPaper";
import {IELTS_FORMS,ieltsWritingTasks,ieltsSpeakingTasks} from "./exam/ieltsTasks";
type Props={board:ExamId;subject:ExamSubject;liveEnabled?:boolean;onActiveChange:(active:boolean)=>void;onAsk?:(q:MockQuestion)=>void;onComplete?:(correct:number,total:number)=>void};
export default function ExamMockCentre({board,subject,liveEnabled=false,onActiveChange,onAsk,onComplete}:Props){
 const [form,setForm]=useState(0),[active,setActive]=useState(false),[electives,setElectives]=useState<JambElective[]>([...JAMB_PRESETS[0].subjects]),[schoolPart,setSchoolPart]=useState<"objective"|"theory"|"practical">("objective");
 const change=(fn:()=>void)=>{if(!active||window.confirm("Changing the paper will discard this attempt. Continue?")){setActive(false);onActiveChange(false);fn();}};
 const activeChange=useCallback((v:boolean)=>{setActive(v);onActiveChange(v);},[onActiveChange]);
 const selectForm=(count:number,labels?:string[])=><label className="mt-4 block text-sm font-semibold">Practice paper<select value={form} onChange={e=>change(()=>setForm(+e.target.value))} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-3">{Array.from({length:count},(_,n)=><option key={n} value={n}>{labels?.[n]??"Set "+(n+1)}</option>)}</select></label>;
 const mockProps={onActiveChange:activeChange,onAsk,onComplete};
 if(board==="jamb")return <><section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5"><h2 className="text-xl font-bold">Build your UTME mock</h2><p className="mt-1 text-sm text-slate-600">Use of English is included. Choose any three available electives.</p>
 <label className="mt-4 block text-sm font-semibold">Subject combination<select value={JAMB_PRESETS.findIndex(p=>p.subjects.join(",")===electives.join(","))} onChange={e=>{const p=JAMB_PRESETS[+e.target.value];if(p)change(()=>setElectives([...p.subjects]));}} className="mt-1 w-full rounded-xl border p-3"><option value={-1}>Custom combination</option>{JAMB_PRESETS.map((p,i)=><option key={p.label} value={i}>{p.label}</option>)}</select></label>
 <div className="mt-3 rounded-xl bg-violet-50 p-3 text-sm font-semibold text-violet-900">Use of English · 60 questions (required)</div>
 <div className="mt-2 grid gap-2 sm:grid-cols-3">{electives.map((s,i)=><label className="text-sm font-semibold" key={i}>Elective {i+1}<select value={s} onChange={e=>change(()=>setElectives(curr=>curr.map((x,j)=>i===j?e.target.value as JambElective:x)))} className="mt-1 w-full rounded-xl border p-3">{JAMB_ELECTIVES.filter(([v])=>v===s||!electives.includes(v)).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></label>)}</div>
 {selectForm(3)}<p className="mt-3 text-xs text-slate-600">Sample combinations are for practice, not confirmation of course admission requirements. Paper sets share some questions.</p></section>
 {validElectives(electives)&&<FullMock key={electives.join("-")+form} id={"jamb-"+electives.join("-")+"-"+form} title="Full UTME practice paper" minutes={120} questions={jambCustomPaper(electives,form)} {...mockProps}/>}</>;
 if(isIelts(board)){
  const variant=board==="ielts-academic"?"academic":"general";
  if(subject==="reading"||subject==="listening"){
   const paper=subject==="reading"?(form===0?longIeltsReading(variant):ieltsReading(variant)):(form===0?longIeltsListening():ieltsListening());
   return <><section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm"><h2 className="text-xl font-bold">{subjectName(subject)} mock</h2>{selectForm(2,["Extended paper","Short-passage practice paper"])}<p className="mt-3 text-xs text-slate-600">{subject==="listening"?"Device-generated English audio; accents, dialogue delivery and timing are not equivalent to official test audio.":"Original passages with mixed question types. Practice score is not an IELTS band."}</p></section><FullMock key={subject+form} id={board+"-"+subject+"-"+form} title={subjectName(subject)+" practice paper"} minutes={subject==="reading"?60:30} questions={paper.questions} passages={paper.passages} listening={subject==="listening"} {...mockProps}/></>;
  }
  return <><section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm"><h2 className="text-xl font-bold">{subjectName(subject)} mock</h2>{selectForm(IELTS_FORMS)}</section><WrittenMock key={subject+form} title={subject==="speaking"?"Speaking · three-part rehearsal":"Writing · both tasks"} minutes={subject==="speaking"?14:60} tasks={subject==="speaking"?ieltsSpeakingTasks(form):ieltsWritingTasks(variant,form)} speaking={subject==="speaking"} review={liveEnabled?{board,subject:"english",skill:subject}:undefined} onActiveChange={activeChange}/></>;
 }
 if(isRegionalExam(board)){
  const questions=regionalPaper(board,subject,form);
  return <><section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm"><h2 className="text-xl font-bold">Timed practice papers</h2>{selectForm(3)}<p className="mt-3 text-xs text-slate-600">These topic-based sets are original multiple-choice practice, not full or official board papers. Sets may share questions. Timing is suggested for practice.</p></section><FullMock key={subject+form} id={board+"-"+subject+"-"+form} title={subjectName(subject,board)+" · timed practice"} minutes={Math.max(20,Math.ceil(questions.length*1.5))} questions={questions} startLabel="Start timed practice" {...mockProps}/></>;
 }
 const school=subject as SchoolSubject,parts=["objective",...(schoolWritten(school,"theory").length?["theory"]:[]),...(schoolWritten(school,"practical").length?["practical"]:[])] as const;
 return <><section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm"><h2 className="text-xl font-bold">Choose a practice paper</h2><div className="mt-3 grid gap-2 sm:grid-cols-3">{parts.map(p=><button key={p} onClick={()=>{if(p!==schoolPart)change(()=>{setSchoolPart(p as typeof schoolPart);setForm(0);});}} className={"rounded-xl border p-3 text-sm font-semibold capitalize "+(schoolPart===p?"border-violet-700 bg-violet-700 text-white":"border-slate-200")}>{p==="practical"?"Virtual practical":p}</button>)}</div>{schoolPart==="objective"&&selectForm(3)}<p className="mt-3 text-xs text-slate-600">Original educational practice. Timings and paper structure are not independently verified for this board.</p></section>
 {schoolPart==="objective"?<FullMock key={form} id={board+"-"+school+"-objective-"+form} title="Objective practice paper" minutes={60} questions={selectPaper(school,school==="english"?50:40,form)} {...mockProps}/>:<WrittenMock key={schoolPart} title={schoolPart==="practical"?"Virtual practical and data analysis":"Theory practice paper"} minutes={schoolPart==="practical"?90:120} tasks={schoolWritten(school,schoolPart)} review={liveEnabled?{board,subject:school,skill:schoolPart}:undefined} onActiveChange={activeChange}/>}</>;
}
