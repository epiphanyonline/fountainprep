import {createClient} from "@supabase/supabase-js";
import {cookies} from "next/headers";
import {globalPortalEnabled,globalPublicEnabled,globalUserAllowed,globalWalletMode} from "@/features/ai-tutor/globalPolicy";
import {acknowledged} from "./launchSafeguards";
export const GLOBAL_COOKIE="__Secure-fountain-global";
const options={auth:{persistSession:false,autoRefreshToken:false}};
export async function verifiedGlobalUser(token?:string) {
  if(!globalPortalEnabled(process.env)||!token||! /^[A-Za-z0-9._-]{1,8192}$/.test(token)) return null;
  try {
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const {data,error}=await createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,options).auth.getUser(token);
    if(error||!data.user||data.user.is_anonymous||!data.user.email_confirmed_at) return null;
    const db=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY!,options);
    const {data:profile,error:profileError}=await db.from("user_profiles").select("role,is_active").eq("id",data.user.id).single();
    if(profileError||profile?.is_active!==true) return null;
    const admin=profile.role==="ADMIN"&&globalUserAllowed(data.user.id,process.env.FOUNTAIN_GLOBAL_PILOT_USERS);
    if(!admin){
      if(!globalPublicEnabled(process.env)||profile.role!=="PARENT")return null;
      const {data:parent,error:parentError}=await db.from("parent_profiles").select("account_type").eq("user_id",data.user.id).maybeSingle();
      if(parentError||!parent||!["PARENT","ADULT_LEARNER"].includes(parent.account_type))return null;
    }
    return {id:data.user.id,email:data.user.email,db,admin};
  } catch {return null;}
}
export async function globalPageUser(){return verifiedGlobalUser((await cookies()).get(GLOBAL_COOKIE)?.value);}
export async function globalApiIdentity(request:Request){return verifiedGlobalUser(request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]+)$/i)?.[1]);}
export async function globalApiUser(request:Request){
 const user=await globalApiIdentity(request),mode=globalWalletMode(process.env);
 if(!user)return null;
 try{return !mode||await acknowledged(user,mode)?user:null;}catch{return null;}
}
export function globalReply(status:number,body:object){return Response.json(body,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}});}
