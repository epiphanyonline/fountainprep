/** Launch scope. Original educational practice only; no affiliation with examination boards. */
export const EXAMS=[
 {id:"jamb",name:"JAMB UTME",description:"University admission preparation",region:"Nigeria"},
 {id:"waec",name:"WAEC WASSCE",description:"Senior secondary examination preparation",region:"West Africa"},
 {id:"neco",name:"NECO SSCE",description:"Senior secondary examination preparation",region:"Nigeria"},
 {id:"ielts-academic",name:"IELTS Academic",description:"University study and professional registration",region:"International"},
 {id:"ielts-general",name:"IELTS General Training",description:"Everyday, workplace and migration English",region:"International"},
] as const;
export type ExamId=typeof EXAMS[number]["id"];
export const SCHOOL_SUBJECTS=[
 ["english","English Language"],["mathematics","Mathematics"],["physics","Physics"],["chemistry","Chemistry"],["biology","Biology"],["economics","Economics"],["government","Government"],["accounting","Accounting"],["commerce","Commerce"],["geography","Geography"],["literature","Literature in English"]
] as const;
export type SchoolSubject=typeof SCHOOL_SUBJECTS[number][0];
export const IELTS_SKILLS=[["reading","Reading"],["listening","Listening"],["writing","Writing"],["speaking","Speaking"]] as const;
export type IeltsSkill=typeof IELTS_SKILLS[number][0];
export type ExamSubject=SchoolSubject|IeltsSkill;
export const isIelts=(exam:ExamId)=>exam==="ielts-academic"||exam==="ielts-general";
export const examName=(id:ExamId)=>EXAMS.find(e=>e.id===id)!.name;
export const subjectName=(s:ExamSubject,exam?:ExamId)=>s==="english"&&exam==="jamb"?"Use of English":[...SCHOOL_SUBJECTS,...IELTS_SKILLS].find(x=>x[0]===s)?.[1]??s;
export const validExam=(v:unknown):v is ExamId=>EXAMS.some(e=>e.id===v);
export const validSchoolSubject=(v:unknown):v is SchoolSubject=>SCHOOL_SUBJECTS.some(e=>e[0]===v);
export const validExamSubject=(exam:ExamId,v:unknown):v is ExamSubject=>isIelts(exam)?IELTS_SKILLS.some(e=>e[0]===v):validSchoolSubject(v);
export type JambElective=Exclude<SchoolSubject,"english">;
export const JAMB_ELECTIVES=SCHOOL_SUBJECTS.filter(s=>s[0]!=="english") as readonly (readonly [JambElective,string])[];
export const JAMB_PRESETS=[
 {label:"Physical sciences",subjects:["mathematics","physics","chemistry"]},
 {label:"Life sciences",subjects:["biology","physics","chemistry"]},
 {label:"Business studies",subjects:["mathematics","economics","commerce"]},
 {label:"Humanities",subjects:["literature","government","economics"]},
] as const;
export function validElectives(values:readonly unknown[]):values is JambElective[]{
 return values.length===3&&new Set(values).size===3&&values.every(v=>validSchoolSubject(v)&&v!=="english");
}
