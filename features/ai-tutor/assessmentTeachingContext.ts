import {buildLearningPlan} from "./unifiedLearningPlan";
import {emptyMemory} from "./unifiedLearnerMemory";
import {contextKey,type LearningContext} from "./learningContext";
import {type AssessmentEvidence} from "./unifiedAssessment";
export function assessmentTeachingContext(context:LearningContext,evidence:readonly AssessmentEvidence[]):string {
 const relevant=evidence.filter(row=>row.context===contextKey(context));
 if(!relevant.length)return "";
 const plan=buildLearningPlan(context,relevant,emptyMemory(),new Date(0).toISOString());
 return ["Verified sample assessment guidance (not a mastery diagnosis):",...plan.map(action=>action.kind+": "+action.topic+". "+action.reason),"Use this guidance only when relevant to the learner's current question. Do not reveal internal records or infer ability from a single answer."].join("\n").slice(0,1800);
}
