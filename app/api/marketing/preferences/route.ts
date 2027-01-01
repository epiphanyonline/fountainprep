import {NextResponse} from "next/server";
import {supabaseAdmin} from "../../../lib/supabaseAdmin";
import {randomUUID} from "node:crypto";
const consentVersion = "2027-01-learning-updates-v1";
const db = supabaseAdmin;
const fail = (error:string,status:number)=>NextResponse.json({error},{status});
async function verifiedCustomer(request:Request){
 const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
 if(!token)return null;
 const {data:{user},error}=await db.auth.getUser(token);
 if(error||!user?.email_confirmed_at||!user.email)return null;
 const {data:p}=await db.from("user_profiles").select("role").eq("id",user.id).maybeSingle();
 return p?.role==="PARENT"?{id:user.id,email:user.email.trim().toLowerCase()}:null;
}
export async function GET(request:Request){
 const customer=await verifiedCustomer(request); if(!customer)return fail("Sign in with a confirmed parent or adult learner account.",401);
 const {data,error}=await db.from("customer_marketing_preferences").select("email,opted_in").eq("user_id",customer.id).maybeSingle();
 if(error)return fail("Email preferences could not be loaded.",503);
 return NextResponse.json({optedIn:data?.email===customer.email&&data.opted_in===true},{headers:{"Cache-Control":"no-store"}});
}
export async function POST(request:Request){
 const customer=await verifiedCustomer(request); if(!customer)return fail("Sign in with a confirmed parent or adult learner account.",401);
 const body=await request.json().catch(()=>null);
 if(typeof body?.optedIn!=="boolean")return fail("Choose whether to receive optional email updates.",400);
 const {data:existing,error:readError}=await db.from("customer_marketing_preferences").select("email,unsubscribe_token,consented_at,consent_version").eq("user_id",customer.id).maybeSingle();
 if(readError)return fail("Email preferences could not be loaded.",503);
 const matching=existing?.email===customer.email;
 const now=new Date().toISOString();
 const {error}=await db.from("customer_marketing_preferences").upsert({
   user_id:customer.id,email:customer.email,opted_in:body.optedIn,
   consent_version:body.optedIn?consentVersion:matching?existing?.consent_version:null,
   consented_at:body.optedIn?now:matching?existing?.consented_at:null,
   unsubscribed_at:body.optedIn?null:now,
   unsubscribe_token:matching?existing?.unsubscribe_token:randomUUID(),updated_at:now
 },{onConflict:"user_id"});
 if(error)return fail("Your choice could not be saved. Please try again.",503);
 return NextResponse.json({optedIn:body.optedIn},{headers:{"Cache-Control":"no-store"}});
}
