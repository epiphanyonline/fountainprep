import type {MockQuestion} from "../mockBank";
const normalise=(s:string)=>s.trim().toLowerCase().replace(/\s+/g," ").replace(/\.$/,"").replace(/^0(?=\d:)/,"");
export function answered(value:string|undefined):boolean{return !!value?.trim();}
export function correctAnswer(q:MockQuestion,value:string|undefined):boolean{
 if(!answered(value))return false;
 return q.entryAnswers? q.entryAnswers.some(a=>normalise(a)===normalise(value!)):q.correctId===value;
}
export function displayAnswer(q:MockQuestion,value:string|undefined){return !answered(value)?"Not answered":q.entryAnswers?value!:q.options.find(o=>o.id===value)?.text??"Not answered";}
export function displayedCorrect(q:MockQuestion){return q.entryAnswers?.[0]??q.options.find(o=>o.id===q.correctId)?.text??"";}
export function questionScore(questions:readonly MockQuestion[],answers:Record<string,string>){return questions.filter(q=>correctAnswer(q,answers[q.id])).length;}
