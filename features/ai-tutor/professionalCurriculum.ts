import {roles} from "../../app/interview-centre/questions";
const starters = [
  [
    "data-analytics",
    "Data quality and reporting",
    "A sales file contains duplicate order IDs and missing prices.",
    "Identify the intended unique key, investigate missing values, reconcile totals and document corrections."
  ],
  [
    "project-management",
    "Planning and risk",
    "A project milestone is two weeks late.",
    "Identify dependencies and blockers, assess recovery options and agree a revised forecast."
  ],
  [
    "finance-accounting",
    "Budget monitoring",
    "Budgeted expenditure is £10,000 and actual expenditure is £12,500.",
    "Calculate the £2,500 adverse variance, investigate drivers and propose corrective action."
  ],
  [
    "aml-compliance",
    "Risk-based due diligence",
    "A fictional customer has incomplete ownership information.",
    "Identify missing evidence, follow approved verification and escalation procedures; do not bypass controls."
  ],
  [
    "business-analysis",
    "Requirements and acceptance criteria",
    "Two departments disagree on a new reporting feature.",
    "Clarify needs, prioritise against agreed outcomes and document testable acceptance criteria."
  ],
  [
    "customer-service",
    "Complaint resolution",
    "A customer disputes a fictional bill.",
    "Listen, verify facts through approved processes, explain options and agree an update."
  ],
  [
    "artificial-intelligence",
    "AI output verification",
    "An AI report contains an unsupported citation.",
    "Verify the source, remove unsupported claims and introduce human review."
  ],
  [
    "digital-marketing",
    "Campaign measurement",
    "A campaign receives 1,000 impressions and 50 clicks.",
    "Calculate a 5% click-through rate and distinguish clicks from conversions."
  ],
  [
    "software-development",
    "Safe debugging",
    "A release introduces a login error.",
    "Reproduce safely, inspect logs, mitigate impact and test the fix before release."
  ],
  [
    "business-administration",
    "Prioritisation and records",
    "Three urgent requests arrive with conflicting deadlines.",
    "Assess impact and deadlines, agree priorities and maintain accurate records."
  ]
] as const;
export const professionalCurriculum=starters.map(([id,topic,scenario,guidance],index)=>({id,title:roles[index][0],topic,scenario,guidance,interviewIndex:index}));
export function findProfessionalRole(id:string){return professionalCurriculum.find(role=>role.id===id);}
