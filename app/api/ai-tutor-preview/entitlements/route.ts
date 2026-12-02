import {textPilotAccess} from "@/features/ai-tutor/textPilotAccess";
import {pilotEntitlement} from "@/features/ai-tutor/pilotEntitlements";
import {isUnifiedPreview} from "@/features/ai-tutor/unifiedPreviewBoundary";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 if(!isUnifiedPreview(process.env.VERCEL_ENV,process.env.VERCEL_GIT_COMMIT_REF))return reply(404,{error:"not_found"});
 try{
 const {userId,db}=await textPilotAccess(request);
 const entitlement=pilotEntitlement(userId,process.env.AYO_TEXT_PILOT_USERS);
 if(!entitlement)return reply(403,{error:"not_authorised"});
 const day=new Date().toISOString().slice(0,10);
 const {data,error}=await db.from("ayo_pilot_usage").select("used").eq("day",day).eq("scope","user:"+userId).maybeSingle();
 if(error)return reply(503,{error:"usage_unavailable"});
 const used=data?.used??0;
 return reply(200,{source:entitlement.source,features:entitlement.features,dailyRequests:entitlement.dailyRequests,used,remaining:Math.max(0,entitlement.dailyRequests-used),day,timezone:"UTC",commercialEnabled:false});
 }catch{return reply(403,{error:"not_authorised"});}
}
