"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
type Review={analysis:number;reasoning:number;recommendations:number;communication:number;feedback:string;passed:boolean;reviewed_at:string};
type Submission={id:string;programme_id:string;submitted_at:string;professional_project_reviews:Review|Review[]|null};
export default function ProfessionalHistoryPanel({studentId}:{studentId:string}){
 const [rows,setRows]=useState<Submission[]>([]),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 const generation=useRef(0);
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(["SIGNED_IN","SIGNED_OUT","USER_UPDATED"].includes(event)){generation.current++;setRows([]);setStatus("");setBusy(false);}});return()=>{generation.current++;subscription.unsubscribe();};},[studentId]);
 async function load(){
 const current=++generation.current;setBusy(true);setRows([]);setStatus("");
 try{
 const {data}=await supabase.auth.getSession();if(current!==generation.current)return;
 if(!data.session)throw Error("Please sign in.");
 const response=await fetch("/api/ai-tutor-preview/professional/history?studentId="+encodeURIComponent(studentId),{headers:{Authorization:"Bearer "+data.session.access_token},cache:"no-store"});
 if(!response.ok)throw Error("Review history is unavailable or access is not enabled.");
 const result=await response.json();if(current!==generation.current)return;
 setRows(result.submissions);if(!result.submissions.length)setStatus("No submissions yet.");
 }catch(e){if(current===generation.current)setStatus(e instanceof Error?e.message:"Unable to load history.");}
 finally{if(current===generation.current)setBusy(false);}
 }
 return <section className="message-card"><h2>Project submissions and feedback</h2><button disabled={busy} onClick={()=>void load()}>{busy?"Loading…":"Refresh submission history"}</button>{status&&<p role="status">{status}</p>}{rows.map(row=>{const review=Array.isArray(row.professional_project_reviews)?row.professional_project_reviews[0]:row.professional_project_reviews;return <article key={row.id}><h3>{row.programme_id.replace(/-/g," ")}</h3><p>{new Date(row.submitted_at).toLocaleDateString()} — {review?review.passed?"Passed":"Revision required":"Awaiting review"}</p>{review&&<><p>Score: {review.analysis+review.reasoning+review.recommendations+review.communication}/16</p><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{review.feedback}</p>{!review.passed&&<p>Open the same workplace project to prepare a revised submission.</p>}</>}</article>;})}<p>Project reviews do not automatically award certificates.</p></section>;
}
