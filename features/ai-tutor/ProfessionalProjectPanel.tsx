"use client";
import {useEffect,useRef,useState} from "react";
import ProfessionalHistoryPanel from "./ProfessionalHistoryPanel";
import ProfessionalPracticePanel from "./ProfessionalPracticePanel";
import {supabase} from "@/app/lib/supabase";
const roles=[["finance-accounting","Finance Administrator"],["data-analytics","Data Analyst"],["project-management","Project Coordinator"],["aml-compliance","Compliance Analyst"],["business-analysis","Business Analyst"],["customer-service","Customer Service Advisor"],["artificial-intelligence","AI Operations Assistant"],["digital-marketing","Digital Marketing Assistant"],["software-development","Junior Software Developer"],["business-administration","Administrative Assistant"]];
type Project={id:string;title:string;scenario:string;tasks:string[];criteria:string[];assessment:string};
export default function ProfessionalProjectPanel({studentId}:{studentId:string}){
 const [project,setProject]=useState<Project|null>(null),[status,setStatus]=useState(""),[notes,setNotes]=useState(""),[busy,setBusy]=useState(false);
 const generation=useRef(0);
 const [consent,setConsent]=useState(false);

 const [role,setRole]=useState("finance-accounting");
 useEffect(()=>{
 const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"||event==="SIGNED_IN"||event==="USER_UPDATED"){generation.current++;setProject(null);setNotes("");setConsent(false);setBusy(false);setStatus("");}});
 return ()=>{generation.current++;subscription.unsubscribe();};
 },[studentId]);
 async function load(){
 const current=++generation.current;setBusy(true);setProject(null);setNotes("");setStatus("");
 try{
 const {data}=await supabase.auth.getSession();
 if(!data.session)throw Error("Please sign in.");
 const response=await fetch("/api/ai-tutor-preview/professional/project?studentId="+encodeURIComponent(studentId)+"&role="+encodeURIComponent(role),{headers:{Authorization:"Bearer "+data.session.access_token},cache:"no-store"});
 if(current!==generation.current)return;
 if(response.status===403){setStatus("An eligible Professional subscription is required.");return;}
 if(!response.ok)throw Error("Project access is not available yet.");
 const result:Project=await response.json();
 if(current===generation.current)setProject(result);
 }catch(e){if(current===generation.current)setStatus(e instanceof Error?e.message:"Unable to load project.");}
 finally{if(current===generation.current)setBusy(false);}
 }
 async function submit(){
 if(!project||!consent||notes.trim().length<50||busy)return;
 const current=++generation.current;setBusy(true);setStatus("");
 try{
 const {data}=await supabase.auth.getSession();
 if(current!==generation.current)return;
 if(!data.session)throw Error("Please sign in.");
 const response=await fetch("/api/ai-tutor-preview/professional/submission",{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token,"Content-Type":"application/json"},body:JSON.stringify({studentId,role,response:notes,consent:true})});
 if(current!==generation.current)return;
 if(!response.ok)throw Error(response.status===429?"Submission unavailable: check limits or duplicate content.":"Submission is not available yet.");
 setStatus("Submitted for review. No graduation credit has been awarded.");setConsent(false);setNotes("");
 }catch(e){if(current===generation.current)setStatus(e instanceof Error?e.message:"Submission failed.");}
 finally{if(current===generation.current)setBusy(false);}
 }
 return <section className="message-card"><h2>Professional workplace practice</h2><p>Apply your learning to a fictional workplace scenario.</p><label>Career pathway<select value={role} onChange={e=>{generation.current++;setRole(e.target.value);setProject(null);setNotes("");setStatus("");setBusy(false);}}>{roles.map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label><button type="button" disabled={busy} onClick={()=>void load()}>{busy?"Checking access…":"Open workplace project"}</button>{status&&<p role="status">{status}</p>}{project&&<div><h3>{project.title}</h3><p>{project.scenario}</p><ol>{project.tasks.map(task=><li key={task}>{task}</li>)}</ol><label>Practice response<textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={6000} rows={8}/></label><p>Notes remain in this session unless you submit them. Use fictional information only; do not include personal or confidential workplace data.</p><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I agree to store this response for authorised review.</label><button type="button" disabled={busy||!consent||notes.trim().length<50} onClick={()=>void submit()}>Submit for review (pilot)</button><h4>Self-review criteria</h4><ul>{project.criteria.map(item=><li key={item}>{item}</li>)}</ul><p>{project.assessment}</p></div>}<ProfessionalPracticePanel key={studentId+":"+role} studentId={studentId} role={role}/><ProfessionalHistoryPanel key={studentId} studentId={studentId}/></section>;
}
