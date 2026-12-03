"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
type Question={id:string;prompt:string;options:{id:string;text:string}[]};
export default function ProfessionalPracticePanel({studentId,role}:{studentId:string;role:string}){
 const [question,setQuestion]=useState<Question|null>(null),[choice,setChoice]=useState(""),[feedback,setFeedback]=useState(""),[busy,setBusy]=useState(false);
 const generation=useRef(0);
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"||event==="SIGNED_IN"||event==="USER_UPDATED"){generation.current++;setQuestion(null);setChoice("");setFeedback("");setBusy(false);}});return ()=>{generation.current++;subscription.unsubscribe();};},[]);
 async function run(submit:boolean){
 const current=++generation.current;setBusy(true);setFeedback("");
 try{
 const {data}=await supabase.auth.getSession();if(!data.session)throw Error("Please sign in.");
 if(current!==generation.current)return;
 const endpoint="/api/ai-tutor-preview/professional/practice";
 const headers={Authorization:"Bearer "+data.session.access_token,"Content-Type":"application/json"};
 const response=await fetch(submit?endpoint:endpoint+"?"+new URLSearchParams({studentId,role}),submit?{method:"POST",headers,body:JSON.stringify({studentId,role,questionId:question?.id,choiceId:choice})}:{headers,cache:"no-store"});
 if(!response.ok)throw Error("Professional practice is unavailable or access is not enabled.");
 const result=await response.json();if(current!==generation.current)return;
 if(submit)setFeedback((result.correct?"Correct. ":"Review this answer. ")+result.explanation);
 else{setQuestion(result);setChoice("");}
 }catch(e){if(current===generation.current)setFeedback(e instanceof Error?e.message:"Practice unavailable.");}
 finally{if(current===generation.current)setBusy(false);}
 }
 return <section><h3>Competency practice</h3><p>Practice feedback only. No graduation credit.</p><button type="button" disabled={busy} onClick={()=>void run(false)}>Load question</button>{question&&<fieldset disabled={busy}><legend>{question.prompt}</legend>{question.options.map(option=><label key={option.id} style={{display:"block"}}><input type="radio" name="professional-practice" checked={choice===option.id} onChange={()=>setChoice(option.id)}/>{option.text}</label>)}<button type="button" disabled={!choice||busy} onClick={()=>void run(true)}>Check answer</button></fieldset>}{feedback&&<p role="status">{feedback}</p>}</section>;
}
