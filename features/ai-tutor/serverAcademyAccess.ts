import {createClient} from "@supabase/supabase-js";
import {academyLearningAccess} from "./academyAccessPolicy";
import type {AcademySubscriptionAccess} from "@/app/fountaintalk/services/subscriptionAccess";

export async function serverAcademyAccess(request:Request,studentId:string,academyCode:string){
 const free=()=>academyLearningAccess(null,academyCode,Date.now());
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_COMMERCIAL_ENABLED!=="true")return free();
 const token=request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1];
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!token||url!=="https://cxuizqygogdzhcehhbmc.supabase.co"||!key||! /^[0-9a-f-]{36}$/i.test(studentId))return free();
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:"Bearer "+token}}});
 const {data:auth,error:authError}=await db.auth.getUser(token);
 if(authError||!auth.user||auth.user.is_anonymous)return free();
 const {data:parent,error:parentError}=await db.from("parent_profiles").select("id").eq("user_id",auth.user.id).maybeSingle();
 if(parentError||!parent)return free();
 const {data:student,error:studentError}=await db.from("student_profiles").select("id").eq("id",studentId).eq("parent_id",parent.id).maybeSingle();
 if(studentError||!student)return free();
 const {data:sub,error:subError}=await db.from("academy_subscriptions").select("id,plan_id,status,current_period_end,trial_ends_at,cancel_at_period_end").eq("user_id",auth.user.id).in("status",["active","trialing"]).maybeSingle();
 if(subError||!sub)return free();
 const {data:assigned,error:assignmentError}=await db.from("academy_subscription_learners").select("student_id").eq("subscription_id",sub.id);
 if(assignmentError||!assigned?.some(row=>row.student_id===studentId))return free();
 const {data:plan,error:planError}=await db.from("academy_subscription_plans").select("id,name,description,billing_interval,price_gbp_pence,included_learner_count,access_tier,academy_access,marketplace_discount_percent,certificate_access,professional_features").eq("id",sub.plan_id).eq("is_active",true).maybeSingle();
 if(planError||!plan||!Array.isArray(plan.academy_access)||(plan.included_learner_count!==null&&assigned.length>plan.included_learner_count))return free();
 const access:AcademySubscriptionAccess={plan:{id:plan.id,name:plan.name,description:plan.description,billingInterval:plan.billing_interval,priceGbpPence:plan.price_gbp_pence,includedLearnerCount:plan.included_learner_count,accessTier:plan.access_tier,academyAccess:plan.academy_access,marketplaceDiscountPercent:plan.marketplace_discount_percent,certificateAccess:plan.certificate_access,professionalFeatures:plan.professional_features},status:sub.status,subscriptionId:sub.id,learnerCovered:true,currentPeriodEnd:sub.current_period_end,trialEndsAt:sub.trial_ends_at,cancelAtPeriodEnd:sub.cancel_at_period_end};
 return academyLearningAccess(access,academyCode,Date.now());
}
