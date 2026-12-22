import {projectReviewerAccess} from "@/features/ai-tutor/projectReviewerAccess";
import {parseProjectReview} from "@/features/ai-tutor/professionalProjectReview";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 try{
 const access=await projectReviewerAccess(request);if(!access)return reply(403,{error:"access_required"});
 const {data,error}=await access.db.from("professional_project_submissions").select("id,programme_id,programme_version,response,submitted_at,professional_project_reviews!left(submission_id)").is("professional_project_reviews",null).order("submitted_at",{ascending:true}).limit(25);
 if(error)return reply(503,{error:"queue_unavailable"});
 return reply(200,{submissions:data});
 }catch{return reply(503,{error:"queue_unavailable"});}
}
export async function POST(request:Request){
 try{
 if(request.headers.get("origin")!==new URL(request.url).origin)return reply(403,{error:"invalid_origin"});
 const access=await projectReviewerAccess(request);if(!access)return reply(403,{error:"access_required"});
 const reader=request.body?.getReader();if(!reader)return reply(400,{error:"invalid_body"});
 let size=0,raw="";const decoder=new TextDecoder();
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>24000){await reader.cancel();return reply(413,{error:"too_large"});}raw+=decoder.decode(value,{stream:true});}
 const body=JSON.parse(raw+decoder.decode()),review=parseProjectReview(body);
 if(!review||typeof body.submissionId!=="string"||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.submissionId))return reply(400,{error:"invalid_review"});
 const {data:submission,error:lookupError}=await access.db.from("professional_project_submissions").select("student_id,programme_version").eq("id",body.submissionId).maybeSingle();
 if(lookupError||!submission||submission.programme_version!=="draft-v1")return reply(404,{error:"submission_unavailable"});
 const {data:student,error:studentError}=await access.db.from("student_profiles").select("parent_id").eq("id",submission.student_id).single();
 if(studentError||!student)return reply(403,{error:"ownership_unverified"});
 const {data:parent,error:parentError}=await access.db.from("parent_profiles").select("user_id").eq("id",student.parent_id).single();
 if(parentError||!parent||parent.user_id===access.reviewerId)return reply(403,{error:"review_not_permitted"});
 const {error}=await access.db.from("professional_project_reviews").insert({submission_id:body.submissionId,reviewer_id:access.reviewerId,...review.rubric,feedback:review.feedback});
 if(error)return reply(error.code==="23505"?409:503,{error:"review_not_saved"});
 return reply(201,{outcome:review.outcome,total:review.total,graduationCredit:false});
 }catch{return reply(400,{error:"unable_to_review"});}
}
