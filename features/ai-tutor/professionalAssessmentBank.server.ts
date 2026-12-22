import "server-only";
export const assessmentBankVersion="draft-v1";
// Draft only: requires subject expert review and expansion before certification.
export const certificationEnabled=false;
const rows=[["finance-accounting","Budget £8,000; actual £9,200. What is the variance?","£1,200 adverse","£1,200 favourable","£9,200 adverse","Check an unexpected supplier charge against the invoice and approval record."],["data-analytics","A join unexpectedly doubles sales totals. What should you check first?","Join key cardinality and duplicate matches","Chart colours","File name","Reconcile totals before and after transformations."],["project-management","A critical-path activity slips with no float. What should you do?","Assess schedule impact and agree recovery actions","Ignore it until launch","Remove the milestone","Document dependencies and communicate a revised forecast."],["aml-compliance","Ownership evidence conflicts with a customer declaration. What is appropriate?","Escalate through approved procedures before proceeding","Ignore the discrepancy","Invent missing details","Record the discrepancy and seek authorised review."],["business-analysis","Which requirement is testable?","Export a CSV containing all filtered records","Make reporting better","Make users happy","Define observable acceptance criteria."],["customer-service","A caller requests another customer's account details. What should you do?","Protect confidentiality and follow verification procedures","Disclose the details","Guess the account balance","Explain privacy limits and offer authorised alternatives."],["artificial-intelligence","An AI report cites a source that cannot be located. What is appropriate?","Verify independently and remove unsupported claims","Publish as written","Invent a citation","Record uncertainty and require human review."],["digital-marketing","A campaign spends £240 and generates 12 conversions. What is cost per conversion?","£20","£12","£240","Compare acquisition costs with conversion value."],["software-development","A fix passes locally but fails integration tests. What should happen?","Investigate the failure before release","Disable all tests","Deploy immediately","Reproduce and add regression coverage."],["business-administration","A confidential document is sent to the wrong internal recipient. What should you do?","Follow incident reporting and containment procedures","Ignore the error","Forward it widely","Record the incident and follow authorised instructions."]] as const;
export function getDraftAssessment(role:string){
 const row=rows.find(r=>r[0]===role);if(!row)return null;
 const index=rows.indexOf(row)%3;
 const options=[row[3],row[4]] as string[];
 options.splice(index,0,row[2]);
 return {id:role+"-draft-01",prompt:row[1],options:options.map((text,i)=>({id:String(i),text})),correctId:String(index),reviewGuidance:row[5]};
}
export function draftAssessmentQuestion(role:string){
 const item=getDraftAssessment(role);if(!item)return null;
 return {id:item.id,prompt:item.prompt,options:item.options,version:assessmentBankVersion};
}
export function gradeDraftAssessment(role:string,id:string,choice:string){
 const item=getDraftAssessment(role);
 if(!item||item.id!==id||!item.options.some(o=>o.id===choice))return null;
 return {correct:item.correctId===choice,graduationCredit:false};
}
