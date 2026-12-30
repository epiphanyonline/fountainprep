/** Original educational practice only; no affiliation with examination boards. */
export const COUNTRIES=[
 ["all","All countries"],["international","International only"],["gb","United Kingdom"],["us","United States"],["au","Australia"],["ca","Canada"],["gh","Ghana"],["ke","Kenya"],["ng","Nigeria"],["za","South Africa"],["gm","The Gambia"],["lr","Liberia"],["sl","Sierra Leone"]
] as const;
export type CountryFilter=typeof COUNTRIES[number][0];
type Country=Exclude<CountryFilter,"all"|"international">;
export const validCountry=(v:unknown):v is CountryFilter=>COUNTRIES.some(([id])=>id===v);
export const SCHOOL_SUBJECTS=[
 ["english","English Language"],["mathematics","Mathematics"],["physics","Physics"],["chemistry","Chemistry"],["biology","Biology"],["economics","Economics"],["government","Government"],["accounting","Accounting"],["commerce","Commerce"],["geography","Geography"],["literature","Literature in English"]
] as const;
export type SchoolSubject=typeof SCHOOL_SUBJECTS[number][0];
export const IELTS_SKILLS=[["reading","Reading"],["listening","Listening"],["writing","Writing"],["speaking","Speaking"]] as const;
export type IeltsSkill=typeof IELTS_SKILLS[number][0];
export type ExamSubject=SchoolSubject|IeltsSkill;
type SubjectOption=readonly [ExamSubject,string];
const maths=["mathematics","Mathematics"] as const, english=["english","English Language"] as const, physics=["physics","Physics"] as const;
const REGIONAL=[
 {id:"gcse",name:"GCSE",description:"Secondary school preparation",region:"United Kingdom · England-focused",countries:["gb"],subjects:[maths,english,physics],scope:"Selected GCSE topics, England-focused; not a complete exam-board or tier syllabus."},
 {id:"a-level",name:"A-level",description:"Advanced secondary school preparation",region:"United Kingdom · England-focused",countries:["gb"],subjects:[maths,physics],scope:"Selected A-level mathematics and physics topics; not a complete specification."},
 {id:"sat",name:"SAT",description:"College admission preparation",region:"United States",countries:["us"],subjects:[maths,["english","Reading and Writing"]],scope:"Selected digital SAT mathematics and reading/writing skills. Timed sets are not adaptive official tests."},
 {id:"act",name:"ACT",description:"College admission preparation",region:"United States",countries:["us"],subjects:[maths,["english","English and Reading"]],scope:"Selected ACT mathematics, English and reading skills, not a full ACT test or scaled score."},
 {id:"naplan",name:"NAPLAN · Year 9",description:"Literacy and numeracy practice",region:"Australia",countries:["au"],subjects:[["mathematics","Numeracy"],["english","Reading and language conventions"]],scope:"Year 9 selected reading, language conventions and numeracy skills. Not an adaptive NAPLAN test; writing not included."},
 {id:"osslt",name:"OSSLT",description:"Ontario secondary school literacy test preparation",region:"Canada · Ontario",countries:["ca"],subjects:[["english","Literacy"]],scope:"Selected Ontario secondary literacy reading and language skills; not a full official literacy test."},
 {id:"bece-ghana",name:"BECE",description:"Junior high school examination practice",region:"Ghana",countries:["gh"],subjects:[maths,english],scope:"Selected junior high mathematics and English topics; not complete BECE coverage."},
 {id:"kcse",name:"KCSE",description:"Secondary education certificate preparation",region:"Kenya",countries:["ke"],subjects:[maths,english,physics],scope:"Selected KCSE mathematics, English and physics skills; no complete syllabus or practical examination."},
 {id:"nsc",name:"NSC · Grade 12",description:"National Senior Certificate preparation",region:"South Africa",countries:["za"],subjects:[maths,["physics","Physical Sciences · Physics"]],scope:"Selected Grade 12 mathematics and physics topics; chemistry and the full NSC specifications are not included."},
 {id:"igcse",name:"Cambridge IGCSE",description:"International secondary school qualification",region:"International",countries:[],subjects:[maths,["english","English · reading and writing"],physics],scope:"Selected Cambridge IGCSE mathematics, English and physics skills; not a complete syllabus, paper or tier."},
] as const satisfies readonly {id:string;name:string;description:string;region:string;countries:readonly Country[];subjects:readonly SubjectOption[];scope:string}[];
export type RegionalExamId=typeof REGIONAL[number]["id"];
const LEGACY=[
 {id:"ielts-academic",name:"IELTS Academic",description:"University study and professional registration",region:"International",countries:[]},
 {id:"ielts-general",name:"IELTS General Training",description:"Everyday, workplace and migration English",region:"International",countries:[]},
 {id:"waec",name:"WAEC WASSCE",description:"Senior secondary examination preparation",region:"West Africa",countries:["gh","ng","gm","lr","sl"]},
 {id:"jamb",name:"JAMB UTME",description:"University admission preparation",region:"Nigeria",countries:["ng"]},
 {id:"neco",name:"NECO SSCE",description:"Senior secondary examination preparation",region:"Nigeria",countries:["ng"]},
] as const satisfies readonly {id:string;name:string;description:string;region:string;countries:readonly Country[]}[];
export const EXAMS=[REGIONAL[0],REGIONAL[2],REGIONAL[4],REGIONAL[5],REGIONAL[6],REGIONAL[7],REGIONAL[8],REGIONAL[9],REGIONAL[1],REGIONAL[3],...LEGACY] as const;
export type ExamId=typeof EXAMS[number]["id"];
export function examsForCountry(country:CountryFilter){
 return EXAMS.filter(e=>country==="all"||(e.countries.length===0)||(country!=="international"&&(e.countries as readonly Country[]).includes(country)));
}
export const regionalExam=(id:ExamId)=>REGIONAL.find(e=>e.id===id);
export const isRegionalExam=(id:ExamId):id is RegionalExamId=>!!regionalExam(id);
export const isIelts=(exam:ExamId)=>exam==="ielts-academic"||exam==="ielts-general";
export const examName=(id:ExamId)=>EXAMS.find(e=>e.id===id)!.name;
export const examSubjects=(id:ExamId):readonly SubjectOption[]=>regionalExam(id)?.subjects??(isIelts(id)?IELTS_SKILLS:SCHOOL_SUBJECTS);
export const subjectName=(s:ExamSubject,exam?:ExamId)=>s==="english"&&exam==="jamb"?"Use of English":(exam?examSubjects(exam):[...SCHOOL_SUBJECTS,...IELTS_SKILLS]).find(x=>x[0]===s)?.[1]??s;
export const validExam=(v:unknown):v is ExamId=>EXAMS.some(e=>e.id===v);
export const validSchoolSubject=(v:unknown):v is SchoolSubject=>SCHOOL_SUBJECTS.some(e=>e[0]===v);
export const validExamSubject=(exam:ExamId,v:unknown):v is ExamSubject=>examSubjects(exam).some(e=>e[0]===v);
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
