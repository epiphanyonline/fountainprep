import {expandedAcademic} from "../curriculum";
import {examModules,type StudyModule} from "@/features/ai-tutor/coursePractice";
import {subjectBank,writtenTasks,type MockQuestion} from "../mockBank";
import {extensionModules,isAdditionalSubject,type WrittenTask} from "./extendedSubjects";
import {writtenExtension} from "./writtenExtension";
import {validElectives,type SchoolSubject,type JambElective,type ExamId} from "./catalogue";
type Core="mathematics"|"english"|"physics"|"chemistry";
type Row=readonly [string,string,string,string,string,string];
function moduleFromRows(id:string,title:string,method:string,example:string,rows:readonly Row[]):StudyModule{
 return {id,title,method,example,questions:rows.map(([prompt,a,b,c,d,explanation],i)=>{
  const options=[a,b,c,d],shift=(i+id.length)%4;
  return {id:id+"-"+i,prompt,options:options.map((_,n)=>({id:String(n),text:options[(n+shift)%4]})),correctId:String((4-shift)%4),explanation};
 })};
}
const passages=[
 {title:"Community transport",text:"When the town council introduced a Saturday bus, the first month attracted few passengers. The service was reliable, but many residents had not heard about it. The council worked with local shops to display timetables and moved the final departure an hour later. Within three months, weekend ridership doubled. Yet the operator warned that passenger numbers alone did not prove the route could pay for itself: fuel costs and driver hours had also increased. The council agreed to monitor costs and ask passengers why they used the bus before deciding whether to expand the route.",
 rows:[
 ["Why was initial ridership low?","Many residents did not know about the service","The bus always broke down","The fare was too high according to every passenger","The route did not exist","The passage identifies lack of awareness."],
 ["Which action was intended to make travel more convenient?","Moving the final departure later","Ending the service earlier","Increasing driver hours without reason","Removing timetables","A later departure created more flexibility."],
 ["What does the operator's warning imply?","Higher ridership does not necessarily mean financial viability","Bus services can never earn revenue","All driver hours are wasted","Passenger opinions replace accounts","Costs must also be considered."],
 ["Which word best describes the council's final approach?","Cautious","Indifferent","Reckless","Secretive","Monitoring before expansion indicates caution."],
 ["What is the passage chiefly about?","How a local service improved and was evaluated","A history of railways","The price of all fuels","How to become a driver","The passage follows launch, improvement and evaluation."]
 ] as Row[]},
 {title:"A library's new approach",text:"A school library had traditionally asked pupils to remain silent throughout every visit. When a new librarian noticed that only a small group borrowed books, she introduced weekly reading circles. Pupils could discuss characters and recommend stories, while a quiet corner remained open for independent reading. Some teachers initially worried about noise, but the librarian reserved one room for discussions and set a clear timetable. Borrowing increased gradually. She did not claim that the change alone improved examination results; instead, she collected pupil feedback and invited teachers to compare reading habits across terms.",
 rows:[
 ["What prompted the new librarian's change?","Few pupils borrowed books","Books had disappeared","Teachers wanted all rooms closed","Exam results were already proven to rise","The librarian observed limited borrowing."],
 ["How did she address teachers' concern?","Reserved a discussion room and timetable","Stopped all reading circles","Introduced loudspeaker announcements","Removed the quiet corner","She structured where and when discussion happened."],
 ["Why mention the quiet corner?","To show independent reading was still supported","To prove no one discussed books","To describe the oldest shelf","To claim all pupils preferred silence","Both group and individual reading were provided."],
 ["The word 'gradually' suggests change was what?","Progressive over time","Sudden and immediate","Impossible","Completely reversed","Gradually means occurring little by little."],
 ["What can be inferred about examination results?","More evidence was needed before attributing changes to circles","Results definitely doubled","The librarian ignored outcomes","No pupil took examinations","She avoided a causal claim and gathered evidence."]
 ] as Row[]},
 {title:"The repair cooperative",text:"A group of artisans in a coastal town formed a repair cooperative. Instead of buying a separate set of expensive tools for each workshop, members contributed to a shared facility. At first, the tools were available whenever a member arrived. During busy periods, however, several people demanded the same equipment. The cooperative introduced a booking schedule and trained members to maintain the tools after each use. Some savings were used to purchase protective equipment. Membership grew, but the organisers kept an emergency reserve because a damaged machine could interrupt work for everyone.",
 rows:[
 ["What was the cooperative's initial purpose?","Share the cost of expensive tools","Replace every workshop with a shop","Prevent all repairs","End artisan training","Sharing facilities reduced duplicate purchases."],
 ["Which problem led to a booking system?","Competing demands for the same equipment","No members wanted equipment","Excessive protective equipment","The schedule was too detailed","Busy periods created conflicts."],
 ["Why was tool maintenance introduced?","To keep shared equipment usable","To increase damage","To remove the reserve","To prevent member training","Maintenance supports reliability."],
 ["The emergency reserve illustrates what?","Preparation for unexpected interruption","Guarantee of unlimited profit","A refusal to save any money","A ban on repairs","The reserve protects against disruptions."],
 ["Which is a suitable title?","Sharing resources responsibly","A coast without artisans","The end of workshops","Why equipment never fails","Cooperation, scheduling and maintenance are key."]
 ] as Row[]}
];
export const comprehensionModules=passages.map(({title,text,rows},i)=>{
 const mod=moduleFromRows("english-comprehension-"+i,title,"Read for the main idea, detail, vocabulary and inference; support answers with evidence from the text.",text,rows);
 return {...mod,questions:mod.questions.map(q=>({...q,prompt:text+"\n\n"+q.prompt}))};
});
const chemistryGroups=[
 ["atomic","Atomic structure and chemical bonding","Compare protons, neutrons and electrons; use electron arrangement to explain ionic and covalent bonding.","Sodium transfers an electron to chlorine to form oppositely charged ions.",0,4],
 ["reactions","Acids, redox and rates","Use acid/base reactions and electron transfer. Explain rate using collision theory.","A catalyst lowers activation energy; it does not change equilibrium at fixed temperature.",4,10],
 ["organic","Organic chemistry and separation","Recognise functional groups and choose separation methods by physical properties.","An alcohol has a hydroxyl group; distillation separates substances by volatility.",10,16],
 ["equilibrium","Equilibrium, periodicity and energy","Apply dynamic equilibrium and classify physical/chemical changes and energy transfers.","At equilibrium forward and reverse rates are equal, even when concentrations differ.",16,24],
 ["quantitative","Quantitative and applied chemistry","Use balanced equations, molar mass, concentration and correct units.","18 g water at molar mass 18 g/mol is one mole; 0.5 mol in 0.25 dm³ is 2 mol/dm³.",24,1000]
] as const;
export function schoolModules(exam:ExamId,subject:SchoolSubject):StudyModule[]{
 if(isAdditionalSubject(subject))return extensionModules(subject);
 if(subject==="chemistry"){
  const bank=subjectBank("chemistry");
  return chemistryGroups.map(([id,title,method,example,start,end])=>({id:"chem-"+id,title,method,example,questions:bank.filter(q=>{const match=q.id.match(/^chemistry-knowledge(\d+)$/);return start===24?!match:!!match&&+match[1]>=start&&+match[1]<end;})})).filter(m=>m.questions.length);
 }
 const track=exam==="jamb"&&subject==="mathematics"?"jamb-maths":exam==="jamb"&&subject==="english"?"jamb-english":null;
 return [...(track?examModules(track):[]),...expandedAcademic("secondary",subject),...(subject==="english"?comprehensionModules:[])];
}
export function schoolBank(subject:SchoolSubject):MockQuestion[]{
 if(isAdditionalSubject(subject))return extensionModules(subject).flatMap(m=>m.questions.map(q=>({...q,section:subject})));
 return [...subjectBank(subject),...(subject==="english"?comprehensionModules.flatMap(m=>m.questions.map(q=>({...q,section:subject}))):[])];
}
export function selectPaper(subject:SchoolSubject,count:number,form:number):MockQuestion[]{
 const bank=schoolBank(subject);const offset=Math.floor(bank.length/3)*Math.max(0,Math.min(2,Math.floor(form)));
 return [...bank.slice(offset),...bank.slice(0,offset)].slice(0,count);
}
export function jambCustomPaper(electives:readonly JambElective[],form=0):MockQuestion[]{
 if(!validElectives(electives))return [];
 // Ensure reading comprehension is included on each form; rotate passage independently.
 form=Math.max(0,Math.min(2,Math.floor(form)||0));
 const passage=comprehensionModules[form%comprehensionModules.length].questions.map(q=>({...q,section:"english"}));
 const english=selectPaper("english",60,form).filter(q=>!q.id.startsWith("english-comprehension")).slice(0,60-passage.length);
 // The core bank has 91 items. Select from it if rotation included too many comprehension items.
 for(const q of subjectBank("english"))if(english.length<60-passage.length&&!english.some(x=>x.id===q.id))english.push(q);
 return [...passage,...english,...electives.flatMap(s=>selectPaper(s,40,form))];
}
export function schoolWritten(subject:SchoolSubject,part:"theory"|"practical"):WrittenTask[]{
 const tasks=isAdditionalSubject(subject)?writtenExtension[subject]??[]:writtenTasks[subject as Core];
 return tasks.filter(t=>part==="practical"?t.prompt.startsWith("Virtual practical"):!t.prompt.startsWith("Virtual practical"));
}
