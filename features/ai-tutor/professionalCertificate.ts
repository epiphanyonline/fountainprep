import {findProfessionalRole} from "./professionalCurriculum";
export type GraduationRecord={academy_code:string;programme_id:string;learner_name:string;certificate_id:string;graduated_at:string;required_lessons:number;completed_lessons:number};
export function professionalCertificate(record:GraduationRecord){
 const role=findProfessionalRole(record.programme_id);
 if(record.academy_code!=="professional-education"||!role||!record.certificate_id?.trim()||!record.learner_name?.trim()||!Number.isFinite(Date.parse(record.graduated_at))||!Number.isSafeInteger(record.required_lessons)||record.required_lessons<=0||record.completed_lessons!==record.required_lessons)return null;
 return {certificateId:record.certificate_id,learnerName:record.learner_name,programme:role.title,awardedAt:record.graduated_at,issuer:"Fountain Prep",award:"Certificate of completion"};
}
// Presentation only. Does not create, approve or independently authenticate a graduation.
