import "server-only";
import {findProfessionalRole} from "./professionalCurriculum";
import {assessmentQuestions,gradePractice} from "./unifiedAssessment";
const context={kind:"general",subject:"professional-education"} as const;
const questionIds:Record<string,string>={"finance-accounting":"pro-finance","data-analytics":"pro-data","project-management":"pro-project","aml-compliance":"pro-compliance","business-analysis":"pro-business","customer-service":"pro-service","artificial-intelligence":"pro-ai","digital-marketing":"pro-marketing","software-development":"pro-software","business-administration":"pro-admin"};
export function professionalPracticeQuestion(roleId:string){
 if(!findProfessionalRole(roleId))return null;
 const q=assessmentQuestions(context).find(item=>item.id===questionIds[roleId]);
 return q?{id:q.id,prompt:q.prompt,options:q.options}:null;
}
export function gradeProfessionalPractice(roleId:string,questionId:string,choiceId:string){
 const question=professionalPracticeQuestion(roleId);
 if(!question||question.id!==questionId)return null;
 const result=gradePractice(context,questionId,choiceId);
 return result?{correct:result.evidence.correct,explanation:result.explanation,graduationCredit:false}:null;
}
// Existing introductory questions are practice only. A separately reviewed,
// versioned assessment bank is required before recording graduation evidence.
