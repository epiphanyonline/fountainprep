import "server-only";
import {findProfessionalRole} from "./professionalCurriculum";
import {professionalGraduationReadiness} from "./professionalGraduation";
type Evidence={student_id:string;programme_id:string;programme_version:string;evidence_kind:string;item_id:string;passed:boolean;reviewed_by:string|null};
type Programme={roleId:string;version:string;lessonIds:readonly string[];assessmentIds:readonly string[];approved:boolean};
// No programme is approved for certification yet.
const approvedProgrammes:readonly Programme[]=[];
export function verifyProfessionalGraduation(studentId:string,roleId:string,version:string,records:readonly Evidence[]){
 const programme=approvedProgrammes.find(p=>p.roleId===roleId&&p.version===version&&p.approved);
 if(!studentId||!findProfessionalRole(roleId)||!programme)return {ready:false,reason:"programme_not_approved"} as const;
 const scoped=records.filter(r=>r.student_id===studentId&&r.programme_id===roleId&&r.programme_version===version&&r.passed===true);
 const count=(kind:string,ids:readonly string[])=>new Set(ids.filter(id=>scoped.some(r=>r.evidence_kind===kind&&r.item_id===id))).size;
 const reviewed=(kind:string,id:string)=>scoped.some(r=>r.evidence_kind===kind&&r.item_id===id&&Boolean(r.reviewed_by));
 return professionalGraduationReadiness({studentId,roleId,programmeVersion:version,requiredLessons:programme.lessonIds.length,completedLessons:count("lesson",programme.lessonIds),requiredAssessmentItems:programme.assessmentIds.length,passedAssessmentItems:count("assessment",programme.assessmentIds),projectReview:reviewed("project","approved-project")?"passed":"pending",finalReview:reviewed("final_review","graduation")?"approved":"pending"});
}
// Only service-authorized evidence may be passed here. No certificate writes.
