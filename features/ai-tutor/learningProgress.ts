import {contexts,type MemorySnapshot} from "./unifiedMemoryPersistence";
import {assessmentSummary} from "./unifiedAssessment";
import {contextKey} from "./learningContext";
export function learningProgress(snapshot:MemorySnapshot){
 return contexts.filter(c=>c.kind!=="homework").map(context=>{
 const summary=assessmentSummary(context,snapshot.evidence);
 const activity=snapshot.memory.entries.find(e=>contextKey(e.context)===contextKey(context));
 return {context,key:contextKey(context),...summary,exchanges:activity?.sessions??0,knowledgeCheckComplete:summary.available>0&&summary.attempted===summary.available,allCorrect:summary.available>0&&summary.correct===summary.available};
 }).filter(row=>row.available>0||row.exchanges>0);
}
