import { professionalCurriculum, professionalLessons } from "./professionalCurriculum";
import type {StudyModule} from "./coursePractice";
const questions: Record<string, readonly [string, readonly string[], number, string]> = {
  "data-analytics": ["Which is the best first step if duplicate order IDs inflate a sales total?",["Delete all repeated IDs without checking","Identify the intended grain and verify why IDs repeat","Change the chart colours","Report the inflated total"],1,"Confirm the row grain and uniqueness rules before fixing duplicates; reconcile the corrected totals."],
  "project-management": ["A key milestone is delayed. What should the coordinator do first?",["Hide the issue","Change every deadline immediately","Identify dependencies, cause and impact, and discuss recovery options","Close all risks"],2,"Understanding the critical dependencies and impact supports a realistic recovery plan."],
  "finance-accounting": ["Budget is £10,000 and actual expense £12,500. How should this be reported?",["£2,500 favourable","£2,500 adverse; investigate the variance","£12,500 favourable","No variance"],1,"Expenditure exceeds budget by £2,500; investigate and document the cause."],
  "aml-compliance": ["A fictional customer provides incomplete ownership evidence. What is appropriate?",["Bypass verification","Invent missing details","Follow approved verification and escalation procedure","Share their details publicly"],2,"Verification and escalation preserve compliance controls and avoid unsupported assumptions."],
  "business-analysis": ["Two departments disagree about a reporting feature. What should the analyst establish?",["The loudest opinion","The business needs, intended outcome and testable requirements","A final design without discussion","A deadline with no requirements"],1,"Understand needs and agree measurable acceptance criteria before selecting a solution."],
  "customer-service": ["A customer disputes a bill. What is the best first approach?",["Promise a refund without checking","Listen, verify relevant facts and explain authorised next steps","Ignore the customer","Argue about who is at fault"],1,"Listening and fact verification help resolve the issue through approved processes."],
  "artificial-intelligence": ["A generated report includes an unsupported citation. What should you do?",["Assume it is real","Invent a more convincing reference","Verify the source and remove unsupported claims","Publish without review"],2,"AI outputs need evidence-based verification before publication."],
  "digital-marketing": ["A campaign gets 50 clicks from 1,000 impressions. What is the click-through rate?",["0.5%","5%","20%","50%"],1,"50 divided by 1,000 × 100 is 5%; clicks are not necessarily conversions."],
  "software-development": ["A deployment causes a login defect. What should you do?",["Reproduce safely, assess impact and test a fix","Edit production data blindly","Disable every security check","Ignore the error"],0,"A controlled reproduction and tested mitigation reduce risks to existing users."],
  "business-administration": ["Three urgent requests have conflicting deadlines. What is a good first response?",["Complete the easiest regardless of impact","Delete the requests","Clarify priorities and deadlines with relevant stakeholders","Accept every deadline without checking"],2,"Clarifying priorities and communicating constraints helps manage workload responsibly."],
};
export function careerModule(roleId: string): StudyModule | undefined {
  const role=professionalCurriculum.find(item=>item.id===roleId);
  const question=questions[roleId];
  if(!role||!question)return undefined;
  const [prompt,choices,correct,explanation]=question;
  return {id:`career-${role.id}`, title: role.topic, method: professionalLessons[role.interviewIndex].lesson, example: role.scenario+" Suggested approach: "+role.guidance, questions:[{id:`career-${role.id}-1`,prompt,options:choices.map((text,i)=>({id:String(i),text})),correctId:String(correct),explanation}]};
}
