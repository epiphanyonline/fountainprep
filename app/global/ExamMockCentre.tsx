"use client";
import {useState} from "react";
import FullMock from "./FullMock";
import WrittenMock from "./WrittenMock";
import {jambPaper,subjectBank,writtenTasks,type MockSubject} from "./mockBank";
import {ieltsReading,ieltsListening} from "./ieltsMockBank";
const academicWriting=[{prompt:"Task 1 (at least 150 words): The table shows an imaginary town's travel modes in 2010 and 2025: car 55% → 40%; bus 20% → 25%; bicycle 10% → 18%; walking 15% → 17%. Summarise main changes and make relevant comparisons.",guidance:"Include an overview: car use declined, other modes increased. Compare the largest change (car −15 percentage points) and remaining modes accurately. Organise data and avoid unsupported reasons."},{prompt:"Task 2 (at least 250 words): Some people believe online learning should replace most classroom learning; others argue that face-to-face teaching remains essential. Discuss both views and give your own opinion.",guidance:"Address both views and your own position; structure paragraphs, develop ideas with examples, use cohesive devices and check vocabulary and grammar. No official band score."}];
const generalWriting=[{prompt:"Task 1 (at least 150 words): You recently attended a community course but cannot complete it due to a change in circumstances. Write to the course organiser. Explain the situation, ask about alternative arrangements, and thank the organiser.",guidance:"Cover all three points, choose polite semi-formal register, use a clear opening, paragraphs and closing."},{prompt:"Task 2 (at least 250 words): Many people spend less time with neighbours than in the past. What are the reasons, and what could communities do to encourage interaction?",guidance:"Discuss causes and feasible solutions, support each with explanation/examples, and conclude consistently. No official band score."}];
const speaking=[{prompt:"Part 1 (4–5 minutes): Tell me about your daily routine, hobbies, and the place where you live. Why do you enjoy these activities?",guidance:"Answer naturally with relevant detail. Avoid memorised scripts."},{prompt:"Part 2 (one minute preparation, then speak for 1–2 minutes): Describe a useful skill you learned. Explain what it was, how you learned it, who helped and why it matters.",guidance:"Organise a coherent extended turn; use examples and appropriate vocabulary."},{prompt:"Part 3 (4–5 minutes): How should schools teach practical skills? How has technology changed learning for adults? What are the advantages and disadvantages of self-directed education?",guidance:"Develop opinions, examples and balanced reasoning. Self-review coherence, vocabulary and grammar; pronunciation requires acoustic assessment."}];
export default function ExamMockCentre({board,subject}:{board:string;subject:string}){
 const [section,setSection]=useState("reading");
 const [schoolPart,setSchoolPart]=useState("objective");
 const isIelts=board.startsWith("ielts");
 if(board==="jamb")return <><FullMock id="jamb-stem" title="JAMB UTME · full-length STEM practice" minutes={120} questions={jambPaper()}/><p className="mt-2 text-xs text-slate-600">One original combination: Use of English (60), Mathematics (40), Physics (40), Chemistry (40). Other subject combinations and official literary/oral requirements are not yet covered.</p></>;
 if(isIelts){
  const variant=board==="ielts-academic"?"academic":"general",reading=ieltsReading(variant),listen=ieltsListening();
  return <section className="mt-6"><h2 className="font-bold text-2xl">Four-skill IELTS mock practice</h2><p className="mt-2 text-sm text-slate-600">Practice all four sections separately. Original passages, locally generated listening audio, writing tasks and a spoken rehearsal; not a validated official paper or band prediction.</p>
   <div className="mt-3 flex flex-wrap gap-2">{["reading","listening","writing","speaking"].map(s=><button key={s} onClick={()=>{if(section!==s&&window.confirm("Changing section leaves your current attempt. Continue?"))setSection(s);}} className={"rounded-lg border px-4 py-2 capitalize "+(s===section?"bg-violet-700 text-white":"")}>{s}</button>)}</div>
   {section==="reading"&&<FullMock key={board+"r"} id={board+"-reading"} title="Reading" minutes={60} questions={reading.questions} passages={reading.passages}/>}
   {section==="listening"&&<FullMock key={board+"l"} id={board+"-listening"} title="Listening" minutes={30} questions={listen.questions} passages={listen.passages} listening/>}
   {section==="writing"&&<WrittenMock key={board+"w"} title="Writing · both tasks" minutes={60} tasks={variant==="academic"?academicWriting:generalWriting}/>}
   {section==="speaking"&&<WrittenMock key={board+"s"} title="Speaking · three-part rehearsal" minutes={14} tasks={speaking} speaking/>}
  </section>;
 }
 const s=(["mathematics","english","physics","chemistry"].includes(subject)?subject:"mathematics") as MockSubject;
 const bank=subjectBank(s).slice(0,s==="english"?50:40);
 const practical=s==="physics"||s==="chemistry";
 return <section className="mt-6"><h2 className="text-xl font-bold">{board.toUpperCase()} {s} paper practice</h2><p className="text-sm text-slate-600">Original objective and theory papers; virtual practical activities where applicable. Practice timings are educational settings, not an assertion of board-certified format or coverage.</p>
 <div className="mt-3 flex gap-2">{["objective","theory",...(practical?["practical"]:[])].map(p=><button key={p} onClick={()=>{if(p!==schoolPart&&window.confirm("Changing paper leaves your current attempt. Continue?"))setSchoolPart(p);}} className={"rounded border px-3 py-2 capitalize "+(p===schoolPart?"bg-violet-700 text-white":"")}>{p}</button>)}</div>
 {schoolPart==="objective"?<FullMock id={board+"-"+s+"-objective"} title="Objective practice paper" minutes={60} questions={bank}/>:<WrittenMock key={schoolPart} title={schoolPart==="practical"?"Virtual practical and data analysis":"Theory practice paper"} minutes={schoolPart==="practical"?90:120} tasks={schoolPart==="practical"?writtenTasks[s].filter(x=>x.prompt.startsWith("Virtual practical")):writtenTasks[s].filter(x=>!x.prompt.startsWith("Virtual practical"))}/>}
 </section>
}
