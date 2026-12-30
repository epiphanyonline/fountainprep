import {globalPageUser} from "../access";
import {acknowledged} from "../launchSafeguards";
import {globalWalletMode} from "@/features/ai-tutor/globalPolicy";
import {kidsEnabled} from "./catalogue";
export type KidsParent=NonNullable<Awaited<ReturnType<typeof globalPageUser>>>;
export async function kidsParentAllowed(user:KidsParent){
 if(user.admin)return true;
 const {data,error}=await user.db.from("parent_profiles").select("account_type").eq("user_id",user.id).maybeSingle();
 return !error&&data?.account_type==="PARENT";
}
export async function kidsPageAccess(){
 const mode=globalWalletMode(process.env);
 if(!mode||!kidsEnabled(process.env))return null;
 const user=await globalPageUser();
 if(!user||!await acknowledged(user,mode)||!await kidsParentAllowed(user))return null;
 return {user,mode};
}
