import {findProfessionalRole} from "./professionalCurriculum";
export type ProfessionalGraduationEvidence={
 studentId:string;roleId:string;programmeVersion:string;
 requiredLessons:number;completedLessons:number;
 requiredAssessmentItems:number;passedAssessmentItems:number;
 projectReview:"pending"|"passed"|"failed";
 finalReview:"pending"|"approved"|"rejected";
};
// Only trusted server records may supply this evidence. No current practice
// activity qualifies. This policy does not issue certificates or write records.
export function professionalGraduationReadiness(evidence:ProfessionalGraduationEvidence|null){
 const validCount=(required:number,completed:number)=>Number.isSafeInteger(required)&&required>0&&Number.isSafeInteger(completed)&&completed===required;
 const requirements={
 programme:Boolean(evidence?.studentId&&evidence.programmeVersion&&findProfessionalRole(evidence.roleId)),
 lessons:Boolean(evidence&&validCount(evidence.requiredLessons,evidence.completedLessons)),
 assessment:Boolean(evidence&&validCount(evidence.requiredAssessmentItems,evidence.passedAssessmentItems)),
 project:evidence?.projectReview==="passed",
 review:evidence?.finalReview==="approved"
 };
 return {requirements,ready:Object.values(requirements).every(Boolean)};
}
