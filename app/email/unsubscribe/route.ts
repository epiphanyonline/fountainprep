import {supabaseAdmin} from "../../lib/supabaseAdmin";
const tokenPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function page(title:string,copy:string,token?:string,status=200){
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>${title} | Fountain Prep</title></head><body style="font-family:Arial,sans-serif;background:#f7f3ff;color:#241739;padding:24px"><main style="max-width:520px;margin:48px auto;background:white;border-radius:18px;padding:28px"><h1 style="color:#5420aa">Fountain Prep</h1><h2>${title}</h2><p>${copy}</p>${token?`<form method="post" action="/email/unsubscribe?token=${token}"><button type="submit" style="padding:12px;background:#6d28d9;color:white;border:0;border-radius:9px">Unsubscribe from learning updates</button></form>`:""}<p><a href="/account#email-preferences">Manage account preferences</a></p></main></body></html>`;
 return new Response(html,{status,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}});
}
export async function GET(request:Request){
 const token=new URL(request.url).searchParams.get("token")||"";
 if(!tokenPattern.test(token))return page("Invalid unsubscribe link","Please sign in to manage email preferences.",undefined,400);
 return page("Email preferences","Would you like to stop receiving optional learning updates and offers? Your essential account emails will continue.",token);
}
export async function POST(request:Request){
 const token=new URL(request.url).searchParams.get("token")||"";
 if(!tokenPattern.test(token))return page("Invalid unsubscribe link","Please sign in to manage email preferences.",undefined,400);
 const now=new Date().toISOString();
 const {data,error}=await supabaseAdmin.from("customer_marketing_preferences").update({opted_in:false,unsubscribed_at:now,updated_at:now}).eq("unsubscribe_token",token).select("user_id").maybeSingle();
 if(error)return page("Please try again","We could not update your preferences. Please try again or email support@fountainprep.com.",undefined,503);
 if(!data)return page("Link no longer valid","Please sign in to update email preferences.",undefined,404);
 return page("You're unsubscribed","You will no longer receive optional Fountain Prep learning updates and offers. Essential account emails will continue.");
}
