import {findProfessionalProject} from "./professionalProjects";
export const reviewCriteria=["analysis","reasoning","recommendations","communication"] as const;
export type Criterion=typeof reviewCriteria[number];
export function parseProjectSubmission(input:unknown){
 if(!input||typeof input!=="object")return null;
 const v=input as Record<string,unknown>;
 if(typeof v.role!=="string"||!findProfessionalProject(v.role)||typeof v.response!=="string")return null;
 const response=v.response.trim();
 if(response.length<50||response.length>6000)return null;
 return {role:v.role,response};
}
export function parseProjectReview(input:unknown){
 if(!input||typeof input!=="object")return null;
 const v=input as Record<string,unknown>;
 if(!v.scores||typeof v.scores!=="object"||typeof v.feedback!=="string")return null;
 const scores=v.scores as Record<string,unknown>;
 const feedback=v.feedback.trim();
 if(feedback.length<20||feedback.length>3000)return null;
 if(!reviewCriteria.every(k=>typeof scores[k]==="number"&&Number.isInteger(scores[k])&&Number(scores[k])>=0&&Number(scores[k])<=4))return null;
 const rubric=Object.fromEntries(reviewCriteria.map(k=>[k,Number(scores[k])])) as Record<Criterion,number>;
 const total=Object.values(rubric).reduce((a,b)=>a+b,0);
 return {rubric,feedback,total,maximum:16,outcome:total>=12&&Object.values(rubric).every(n=>n>=2)?"passed" as const:"revision_required" as const};
}
// Provisional rubric, not a certification standard. Reviewer identity and
// authorization must be established server-side before accepting any review.
