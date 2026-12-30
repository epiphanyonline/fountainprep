import {globalApiUser,globalApiIdentity,globalReply} from "../../access";
import {globalPortalEnabled,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {readSmallJson} from "@/features/ai-tutor/unifiedMemoryBoundary";
import {parseProgress} from "../../progressContract";
export const dynamic="force-dynamic";
async function handle(request:Request){
 if(!globalPortalEnabled(process.env))return globalReply(404,{error:"not_found"});
 if(request.method!=="GET"&&!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
 const user=await (request.method==="DELETE"?globalApiIdentity(request):globalApiUser(request));
 if(!user)return globalReply(403,{error:"not_authorised"});
 try{
  const db=user.db;
  if(request.method==="DELETE"){
   const {error}=await db.from("fountain_global_progress_consent").delete().eq("user_id",user.id);
   if(error)throw error;
   return globalReply(200,{enabled:false,results:[]});
  }
  if(request.method==="POST"){
   let body:unknown;try{body=await readSmallJson(request);}catch{return globalReply(400,{error:"invalid_request"});}
   if(!body||typeof body!=="object")return globalReply(400,{error:"invalid_request"});
   const value=body as Record<string,unknown>;
   if(value.action==="enable"){
    const {error}=await db.from("fountain_global_progress_consent").upsert({user_id:user.id},{onConflict:"user_id",ignoreDuplicates:true});
    if(error)throw error;
   }else if(value.action==="record"){
    const result=parseProgress(value.result);if(!result)return globalReply(400,{error:"invalid_result"});
    const {data:consent,error}=await db.from("fountain_global_progress_consent").select("id").eq("user_id",user.id).maybeSingle();
    if(error)throw error;
    if(!consent)return globalReply(409,{error:"not_enrolled"});
    const {error:writeError}=await db.from("fountain_global_progress_results").upsert({user_id:user.id,enrollment_id:consent.id,scope:result.scope,item:result.item,correct:result.correct,total:result.total,updated_at:new Date().toISOString()},{onConflict:"user_id,enrollment_id,scope,item"});
    if(writeError)throw writeError;
   }else return globalReply(400,{error:"invalid_request"});
  }
  const {data:consent,error}=await db.from("fountain_global_progress_consent").select("id").eq("user_id",user.id).maybeSingle();
  if(error)throw error;
  if(!consent)return globalReply(200,{enabled:false,results:[]});
  const {data,error:readError}=await db.from("fountain_global_progress_results").select("scope,item,correct,total,updated_at").eq("user_id",user.id).eq("enrollment_id",consent.id).order("updated_at",{ascending:false}).limit(1000);
  if(readError)throw readError;
  return globalReply(200,{enabled:true,results:(data??[]).map(row=>parseProgress(row)).filter(Boolean),limited:(data??[]).length===1000});
 }catch{return globalReply(503,{error:"progress_unavailable"});}
}
export const GET=handle;
export const POST=handle;
export const DELETE=handle;
