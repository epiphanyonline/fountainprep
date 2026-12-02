import {serverAcademyAccess} from "@/features/ai-tutor/serverAcademyAccess";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_COMMERCIAL_ENABLED!=="true")return reply(404,{error:"not_found"});
 try{
 const studentId=new URL(request.url).searchParams.get("studentId")??"";
 const rights=await serverAcademyAccess(request,studentId,"professional-education");
 if(!rights.professional)return reply(403,{error:"professional_access_required"});
 return reply(200,{id:"finance-budget-project",title:"Finance Administrator: monthly budget review",scenario:"A fictional department has a monthly budget of £20,000. Staffing budget £12,000, actual £12,800; supplies budget £5,000, actual £4,600; services budget £3,000, actual £3,900.",tasks:["Calculate each variance and the overall variance.","Identify favourable and adverse variances.","Draft a short management summary explaining what you would investigate.","Recommend two proportionate follow-up actions."],criteria:["Accurate calculations","Clear distinction between facts and assumptions","Practical recommendations","Concise professional communication"],assessment:"Practice project only; no verified grade or certificate is issued."});
 }catch{return reply(503,{error:"access_unavailable"});}
}
