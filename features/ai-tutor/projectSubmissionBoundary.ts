import {parseProjectSubmission} from "./professionalProjectReview";
export type SubmissionStore={authorize:(request:Request,studentId:string)=>Promise<boolean>;save:(input:{studentId:string;role:string;response:string;version:string})=>Promise<{id:string}|null>};
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function submitProfessionalProject(request:Request,store:SubmissionStore,enabled:boolean){
 if(!enabled)return reply(404,{error:"disabled"});
 if(request.method!=="POST"||request.headers.get("origin")!==new URL(request.url).origin)return reply(403,{error:"invalid_request"});
 try{
 const reader=request.body?.getReader();if(!reader)return reply(400,{error:"invalid_body"});
 let size=0,raw="";const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>40000){await reader.cancel();return reply(413,{error:"too_large"});}raw+=decoder.decode(value,{stream:true});}
 const body=JSON.parse(raw+decoder.decode());
 const submission=parseProjectSubmission(body);
 if(!submission||typeof body.studentId!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.studentId)||body.consent!==true)return reply(400,{error:"invalid_submission"});
 if(!await store.authorize(request,body.studentId))return reply(403,{error:"access_required"});
 const saved=await store.save({studentId:body.studentId,...submission,version:"draft-v1"});
 return saved?reply(201,{id:saved.id,status:"submitted",graduationCredit:false}):reply(429,{error:"submission_unavailable"});
 }catch{return reply(400,{error:"unable_to_submit"});}
}
// Storage adapter must enforce atomic quotas and duplicate prevention.
// No hosted storage adapter or live route enabled by this module.
