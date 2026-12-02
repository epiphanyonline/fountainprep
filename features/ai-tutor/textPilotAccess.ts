import {createClient} from "@supabase/supabase-js";
import {pilotEntitlement} from "./pilotEntitlements";
export function textPilotUserAllowed(userId:string,allowlist:string|undefined):boolean {
 return pilotEntitlement(userId,allowlist)?.features.includes("text")===true;
}
export async function textPilotAccess(request:Request){
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.FOUNTAIN_UNIFIED_AI_ENABLED!=="true"||process.env.FOUNTAIN_UNIFIED_ACCESS_VERIFIED!=="true"||process.env.FOUNTAIN_UNIFIED_BUDGET_APPROVED!=="true")throw Error("Pilot disabled");
 const token=request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1];
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!token||!url||!anon||!key)throw Error("Access unavailable");
 const opts={auth:{persistSession:false,autoRefreshToken:false}};
 const {data,error}=await createClient(url,anon,opts).auth.getUser(token);
 if(error||!data.user||data.user.is_anonymous||!textPilotUserAllowed(data.user.id,process.env.AYO_TEXT_PILOT_USERS))throw Error("Not authorised");
 return {userId:data.user.id,db:createClient(url,key,opts)};
}
