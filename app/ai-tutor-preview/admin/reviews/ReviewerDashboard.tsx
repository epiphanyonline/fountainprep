"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
const criteria=["analysis","reasoning","recommendations","communication"] as const;
type Submission={id:string;programme_id:string;programme_version:string;response:string;submitted_at:string};
export default function ReviewerDashboard(){
 const [rows,setRows]=useState<Submission[]>([]),[selected,setSelected]=useState<Submission|null>(null),[scores,setScores]=useState({analysis:0,reasoning:0,recommendations:0,communication:0}),[feedback,setFeedback]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 const generation=useRef(0);
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(["SIGNED_IN","SIGNED_OUT","USER_UPDATED"].includes(event)){generation.current++;setRows([]);setSelected(null);setFeedback("");setStatus("");setBusy(false);}});return()=>{generation.current++;subscription.unsubscribe();};},[]);
 async function run(save:boolean){
 const current=++generation.current;setBusy(true);setStatus("");
 try{
 const {data}=await supabase.auth.getSession();if(current!==generation.current)return;
 if(!data.session)throw Error("Sign in as an authorised reviewer.");
 const response=await fetch("/api/ai-tutor-preview/professional/review",{method:save?"POST":"GET",headers:{Authorization:"Bearer "+data.session.access_token,"Content-Type":"application/json"},cache:"no-store",...(save?{body:JSON.stringify({submissionId:selected?.id,scores,feedback})}:{})});
 if(current!==generation.current)return;
 if(!response.ok)throw Error("Review unavailable or access denied.");
 const result=await response.json();if(current!==generation.current)return;
 if(save){setRows(previous=>previous.filter(row=>row.id!==selected?.id));setSelected(null);setFeedback("");setStatus("Review recorded. No graduation credit awarded.");}
 else{setRows(result.submissions);setSelected(null);setFeedback("");}
 }catch(e){if(current===generation.current)setStatus(e instanceof Error?e.message:"Request failed.");}
 finally{if(current===generation.current)setBusy(false);}
 }
 return <main style={{maxWidth:900,margin:"auto",padding:24}}><h1>Professional project reviews</h1><p>Private pilot. Reviews are final for each submission; revisions require a new submission.</p><button disabled={busy} onClick={()=>void run(false)}>Refresh queue</button>{status&&<p role="status">{status}</p>}<ul>{rows.map(row=><li key={row.id}><button disabled={busy} onClick={()=>{setSelected(row);setScores({analysis:0,reasoning:0,recommendations:0,communication:0});setFeedback("");}}>{row.programme_id} — {new Date(row.submitted_at).toLocaleDateString()}</button></li>)}</ul>{selected&&<section><h2>{selected.programme_id}</h2><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{selected.response}</p>{criteria.map(key=><label key={key} style={{display:"block"}}>{key}<select disabled={busy} value={scores[key]} onChange={e=>setScores(previous=>({...previous,[key]:Number(e.target.value)}))}>{[0,1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>)}<p>Total: {Object.values(scores).reduce((a,b)=>a+b,0)}/16</p><label>Feedback<textarea disabled={busy} value={feedback} onChange={e=>setFeedback(e.target.value)} maxLength={3000} rows={6}/></label><button disabled={busy||feedback.trim().length<20} onClick={()=>void run(true)}>Record final review</button></section>}</main>;
}
