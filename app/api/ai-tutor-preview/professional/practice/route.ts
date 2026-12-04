import {professionalPracticeQuestion,gradeProfessionalPractice} from "@/features/ai-tutor/professionalPracticeGrading";
import {serverAcademyAccess} from "@/features/ai-tutor/serverAcademyAccess";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
async function allowed(request:Request,studentId:string){
 return (await serverAcademyAccess(request,studentId,"professional-education")).professional;
}
export async function GET(request:Request){
 try{
 const params=new URL(request.url).searchParams;
 if(!await allowed(request,params.get("studentId")??""))return reply(403,{error:"access_required"});
 const question=professionalPracticeQuestion(params.get("role")??"");
 return question?reply(200,question):reply(404,{error:"question_not_found"});
 }catch{return reply(503,{error:"unavailable"});}
}
export async function POST(request:Request){
 try{
 if(request.headers.get("origin")!==new URL(request.url).origin)return reply(403,{error:"invalid_origin"});
 const reader=request.body?.getReader();if(!reader)return reply(400,{error:"invalid_body"});
 let size=0;const decoder=new TextDecoder();let raw="";
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return reply(413,{error:"too_large"});}raw+=decoder.decode(value,{stream:true});}
 raw+=decoder.decode();
 const body=JSON.parse(raw);
 if(!body||!["studentId","role","questionId","choiceId"].every(k=>typeof body[k]==="string"&&body[k].length<=100))return reply(400,{error:"invalid_body"});
 if(!await allowed(request,body.studentId))return reply(403,{error:"access_required"});
 const result=gradeProfessionalPractice(body.role,body.questionId,body.choiceId);
 return result?reply(200,result):reply(400,{error:"invalid_answer"});
 }catch{return reply(400,{error:"unable_to_grade"});}
}
