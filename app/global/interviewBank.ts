import {roles,extraQuestions,roleGuidance,generalQuestions,generalGuidance} from "./questions";
import {expandedCareerQuestions,customCareerId,type InterviewPair} from "./interviewCareers";
type Pair=InterviewPair;
const further:readonly (readonly Pair[])[]=[
[
 ["A dashboard shows revenue rising while profit falls. How would you investigate?","Validate both metric definitions; segment price, cost and mix, compare period cut-offs, and explain drivers with evidence."],
 ["How would you check whether a dataset is representative of its target population?","Compare sampling frame, coverage, non-response and segment distributions; identify limitations before generalising."],
 ["What is the difference between a primary key and a foreign key?","A primary key uniquely identifies a record; a foreign key references another table's key and supports relationships."],
 ["A report suddenly contains twice as many records. Where would you look first?","Check join grain and cardinality, duplicate source imports, date filters and upstream changes; reconcile row counts."],
 ["Explain when you would use a window function in SQL.","Describe partition and order; use running totals, ranking or row comparison without collapsing groups."],
 ["How would you measure whether a new process reduced turnaround time?","Define start/end, baseline and comparable cohorts; compare median/percentiles and check volume or mix changes."],
 ["When is a median more informative than a mean?","Use median for skewed distributions or extreme outliers; explain the trade-off and report distribution."],
 ["What makes a chart misleading?","Check axes, scale, truncated baselines, denominators, cherry-picked periods and misleading visual encodings."],
 ["How would you investigate an unexpected null rate in a data pipeline?","Check source completeness, schema changes, parsing and join failures; trace lineage and add checks."],
 ["Describe how you would define a useful business KPI.","Start from a decision, define numerator/denominator and period, agree ownership, thresholds and data quality."],
 ["How would you handle conflicting results from two reports?","Align definitions, grain, source, date and refresh; reconcile samples, document discrepancies and agree authoritative source."],
 ["A manager asks for a conclusion before the analysis is complete. How would you respond?","Provide verified preliminary findings and uncertainty, agree a timeline, and avoid presenting assumptions as facts."],
 ["How would you explain a correlation that might not be causal?","Consider confounders, reverse causation and study design; suggest controlled testing or further evidence."],
 ["How would you build a reusable data-cleaning pipeline?","Define schema and checks, make transformations repeatable/versioned, retain provenance and log exceptions."],
 ["What would you include in an analysis handover?","Share question, definitions, reproducible query, data limitations, findings, decisions and maintenance instructions."]
],
[
 ["A critical supplier reports a two-week delay. What do you do?","Confirm impact on critical path and dependencies, evaluate mitigation options, record risk and escalate decisions."],
 ["How would you build an initial project plan?","Confirm objectives and acceptance criteria, break down work, estimate dependencies/resources, set milestones and risks."],
 ["What is the difference between an issue and a risk?","An issue has occurred; a risk is uncertain. Assign owners, response actions, dates and escalation routes."],
 ["How do you know whether a project is on track?","Compare actual delivery and cost against an agreed baseline, check quality and risk, forecast rather than rely on percent complete."],
 ["What would you include in a project status report?","Summarise outcomes, schedule/cost, milestones, risks, decisions needed and next steps for the audience."],
 ["How would you resolve a conflict over shared resources?","Make demand and constraints visible; compare priority and impact, negotiate alternatives and escalate unresolved trade-offs."],
 ["When would you use agile delivery rather than a sequential plan?","Consider uncertainty, feedback needs, dependencies and regulatory constraints; choose an appropriate hybrid if useful."],
 ["How would you recover an unsuccessful sprint?","Review evidence without blame, identify impediments, re-plan backlog and capacity, and track one measurable improvement."],
 ["How would you define project success beyond completing tasks?","Connect delivery to benefits, adoption, quality, time and budget; agree measurable outcomes with owners."],
 ["A change request appears beneficial but adds substantial costs. How do you handle it?","Document value and cost, schedule and risk impacts, seek authorised change approval and update the baseline."],
 ["How would you manage stakeholders who disagree on what success means?","Clarify outcomes, facilitate shared measures, set decision roles and record agreements."],
 ["How would you prevent risks from being ignored?","Maintain current register, review likelihood/impact, define triggers and owners, and escalate according to thresholds."],
 ["What should happen at project closure?","Confirm acceptance and handover, close risks/contracts, document lessons and agree benefit tracking."],
 ["How would you manage project dependencies across teams?","Map interfaces and dates, obtain owner commitments, identify critical constraints, establish communication and fallback."],
 ["How do you estimate when requirements are still evolving?","Use ranges and assumptions, break work into smaller items, timebox discovery and refine estimates with evidence."]
],
[
 ["What is the difference between cash flow and profit?","Profit includes accruals and non-cash items; cash flow records movements of cash. Reconcile using working capital and other adjustments."],
 ["A supplier invoice is received after period close. What do you consider?","Review service date, materiality, accrual requirement and approved close procedure; retain supporting evidence."],
 ["How would you investigate an unreconciled bank receipt?","Trace bank reference, receivables and ledger; identify timing or allocation issues, document and escalate unknown items."],
 ["Explain the purpose of an aged receivables report.","Group outstanding invoices by due dates, identify collection risk, and support accurate follow-up and provisions."],
 ["How would you review a balance sheet reconciliation?","Agree opening/closing balance, reconcile independent evidence, identify aged items and obtain review sign-off."],
 ["A budget holder challenges your variance analysis. How do you respond?","Check underlying data, distinguish price/volume/timing, hear operational explanation and agree corrective steps."],
 ["How would you prepare an accrual estimate?","Identify incurred but uninvoiced goods/services, use contracts or usage data, document estimate and reverse when appropriate."],
 ["Explain working capital and its significance.","Current assets minus current liabilities; evaluate liquidity, receivables, inventory and payables without relying on one ratio."],
 ["How would you spot a duplicate or fraudulent invoice?","Use matching references, supplier details and purchase orders; do not accuse prematurely; follow verification and escalation."],
 ["What controls reduce payment errors?","Segregate duties, match invoices and orders, verify bank changes independently, obtain approval and reconcile."],
 ["What is the purpose of a trial balance?","List debit and credit ledger balances to check arithmetic equality; equality does not prove transactions are correctly classified."],
 ["How do you communicate a financial issue to a non-finance manager?","Explain business impact clearly, separate facts and assumptions, quantify options and agree a decision or next action."],
 ["How would you improve monthly reporting speed without sacrificing quality?","Map bottlenecks, automate repeatable checks, set deadlines and owners, reconcile and retain review controls."],
 ["Explain capital expenditure versus revenue expenditure.","Capex creates or enhances an asset under applicable policy; revenue expenditure supports ongoing operations. Consider recognition and documentation."],
 ["How would you build a budget forecast?","Start from current actuals and committed spend, update assumptions, scenario-test uncertainties, and compare against approved plan."]
],
[
 ["How would you approach a customer whose activity differs from their profile?","Compare transactions to known expected activity, gather objective evidence, document discrepancies and use approved escalation."],
 ["What is a risk-based approach to compliance?","Apply proportionate measures based on assessed risk, document rationale and review changes; follow jurisdiction and internal rules."],
 ["How would you verify beneficial ownership in a complex structure?","Trace ownership/control using reliable records, identify missing evidence, apply approved thresholds and escalate unclear structures."],
 ["A colleague suggests bypassing an onboarding control to meet a target. What do you do?","Explain the control and risk, do not override authority, document concern and escalate through appropriate channels."],
 ["Explain the purpose of transaction monitoring.","Identify activity inconsistent with expected behaviour or known risk patterns; alerts require investigation, not automatic guilt."],
 ["What would you consider when assessing a politically exposed person?","Follow applicable risk-based policy, due diligence and approval requirements; status is not proof of wrongdoing."],
 ["How do you prioritise a large alert queue?","Use approved risk indicators, deadlines and severity; document decisions and escalate capacity issues."],
 ["What makes an investigation record useful?","Clear factual chronology, evidence sources, rationale, actions and outcomes; restrict access and avoid speculation."],
 ["How would you handle potentially inaccurate sanctions screening matches?","Verify identifiers and match quality, use approved resolution procedures, escalate ambiguous matches."],
 ["How do you keep compliance knowledge current?","Use regulator and policy updates, training and approved guidance; seek clarification when rules differ."],
 ["What is the difference between screening and ongoing monitoring?","Screening checks relevant lists and identifiers; monitoring evaluates ongoing transactions and changes in customer risk."],
 ["How do you explain a request for documentation to a customer?","Use neutral, clear wording, explain legitimate requirements within policy, protect confidentiality and avoid disclosing investigation details."],
 ["How would you measure the effectiveness of a compliance control?","Assess coverage, quality, false positives, timeliness and exceptions; test samples and follow independent review."],
 ["What would you do after finding inconsistent customer records?","Verify authoritative sources, resolve or escalate discrepancies, update records under policy and keep evidence."],
 ["Describe how you balance customer experience with regulatory obligations.","Explain necessary controls clearly, minimise unnecessary data, apply proportionate measures and never bypass requirements."]
],
[
 ["How would you distinguish a business requirement from a solution requirement?","Business requirements describe outcomes; solution requirements specify capabilities/constraints. Trace each back to value."],
 ["What would you do when a stakeholder requests a solution before defining the problem?","Explore the underlying need, current process and evidence, consider alternatives and validate outcomes."],
 ["How do you make requirements testable?","Use concrete conditions, data examples and acceptance criteria; clarify exceptions and agree with stakeholders."],
 ["How would you investigate a process bottleneck?","Map actual steps and wait times, quantify volume and rework, identify root causes and test improvements."],
 ["What should a useful user story contain?","Identify user, need and value; add clear acceptance criteria and dependencies without overprescribing design."],
 ["How would you handle conflicting requirements?","Record both needs, identify underlying objectives, prioritise by value/risk and obtain an authorised decision."],
 ["Explain functional versus non-functional requirements.","Functional describes behaviour; non-functional specifies quality constraints such as security, reliability and performance."],
 ["How would you plan user acceptance testing?","Link scenarios to requirements, use representative test data and edge cases, record outcomes and sign-off."],
 ["How do you validate a future-state process map?","Walk through with users, confirm roles/handoffs, test exceptions and compare measures to expected outcomes."],
 ["A requirement changes after development starts. How do you respond?","Assess impact, trace dependencies and acceptance criteria, document change and obtain approval."],
 ["What is a gap analysis?","Compare current capability with desired state, identify gaps, prioritise and propose options with evidence."],
 ["How would you elicit needs from a quiet or reluctant user group?","Choose accessible methods, ask open questions, observe workflows, protect psychological safety and validate findings."],
 ["How do you know whether a delivered feature achieved business value?","Measure agreed baseline/outcome, adoption and unintended effects; use evidence from representative users."],
 ["Describe the role of a requirements traceability matrix.","Connect needs, requirements, design/tests and acceptance; maintain ownership and control changes."],
 ["How would you present options to a decision-maker?","Explain alternatives, benefits, costs, risks, dependencies and a transparent evaluation method."]
],
[
 ["A customer says they have already explained their problem three times. How would you respond?","Acknowledge frustration, review available notes, ask only essential questions, take ownership and confirm next steps."],
 ["How would you handle a billing query you cannot immediately resolve?","Verify account safely, investigate charges, explain what is known, escalate appropriately and give a realistic update."],
 ["What does a good complaint record include?","Capture chronology, customer's concern, evidence, actions, promised updates and resolution without irrelevant sensitive detail."],
 ["A customer asks for a promise you cannot guarantee. What do you say?","Be honest about limits, explain authorised options and give a realistic next step without overpromising."],
 ["How do you deal with competing customer enquiries?","Prioritise urgency and impact under service rules, maintain accurate notes, communicate expectations and request help."],
 ["How would you support a customer who struggles to understand a process?","Use plain language and small steps, check understanding respectfully, offer accessible authorised alternatives."],
 ["What makes first-contact resolution useful but imperfect?","It measures resolving without repeat contact; quality and customer needs matter, so avoid rushing or misclassifying cases."],
 ["You discover you gave a customer incorrect information. What do you do?","Correct promptly, apologise, explain accurate options, document and follow escalation if harm occurred."],
 ["How do you protect customer information in a remote support role?","Verify identity, use approved channels, access minimum data, avoid personal devices/notes and follow security policy."],
 ["How would you respond to an abusive customer?","Stay calm, set respectful boundaries, follow safety policy, escalate if needed and record objective facts."],
 ["How do you handle a customer asking for an exception?","Understand reason, check discretion and policy, explain options and escalate without promising outcome."],
 ["What would you do if a system outage affects many enquiries?","Confirm incident, communicate approved information, record impacts, provide alternatives and update customers as appropriate."],
 ["How do you improve your performance after call quality feedback?","Review examples, identify specific behaviour, practise and track changes in quality and customer outcomes."],
 ["Describe how you would explain an unexpected fee.","Review the facts and policy, explain calculation in plain language, distinguish disputes and escalate where necessary."],
 ["How would you close a conversation effectively?","Summarise resolution/next steps, confirm understanding and ownership, ensure accurate notes and thank the customer."]
],
[
 ["What makes an AI evaluation dataset useful?","Use representative tasks, clear labels/rubrics, edge cases and held-out data; avoid leakage and assess limitations."],
 ["What is hallucination, and how would you reduce its impact?","Unsupported generated claims; ground in reliable sources, verify outputs, constrain tasks and use human review."],
 ["When is a smaller model preferable to a stronger model?","Compare quality, latency, cost, privacy and task difficulty using representative tests rather than model size alone."],
 ["How would you design an AI assistant for helpdesk tasks?","Define supported intents, permissions and escalation; ground in approved knowledge, test accuracy and monitor risks."],
 ["Explain retrieval-augmented generation in plain language.","Retrieve relevant trusted information and put it in model context; evaluate retrieval quality and verify citations."],
 ["Why are prompt injection attacks a concern?","Untrusted input can attempt to override instructions; separate data and commands, limit tools and validate actions."],
 ["How do you decide when an AI answer needs human review?","Use consequence, uncertainty, policy, failure history and clear thresholds; route high-risk decisions to humans."],
 ["What should an AI product monitor after launch?","Track quality, latency, errors, safety incidents, user feedback, costs and changes in input distribution."],
 ["How would you handle biased AI output?","Identify affected groups and contexts, evaluate representative cases, investigate causes and improve data/policy/review."],
 ["Explain the difference between a model response and a verified action.","Generated text may be wrong; tools or trusted records must confirm execution and results before claims."],
 ["How would you test an AI tutor?","Use representative ages and subjects, factual checks, misconception feedback, ambiguity, safeguards and accessibility tests."],
 ["What is a token budget and why does it matter?","Tokens bound input/output cost and context; allocate them deliberately and track truncation and quality."],
 ["How would you design a fallback for model outages?","Use timeout, controlled retry, clear failure messages and safe non-AI workflows; avoid claiming generation succeeded."],
 ["How would you evaluate whether AI improves a workflow?","Compare against baseline outcomes, cost, quality and user effort with representative testing and clear success criteria."],
 ["Describe how you would prevent confidential information entering a model.","Minimise and redact, use approved processing and retention, enforce permissions, log only needed metadata."]
],
[
 ["How would you choose KPIs for an awareness campaign versus a sales campaign?","Align objective with metrics: qualified reach/recall versus conversion, acquisition cost and revenue; avoid vanity metrics."],
 ["Explain customer acquisition cost and lifetime value.","CAC is acquisition spend divided by acquired customers under a defined scope; LTV estimates contribution over relationship with assumptions."],
 ["How would you evaluate a landing page with high traffic but low conversion?","Check tracking, traffic quality, offer clarity, speed, mobile usability and funnel steps; test changes."],
 ["What would you include in a campaign brief?","Brand/offer, audience insight, objective, message, channel, creative, budget, metrics, constraints and testing plan."],
 ["How do you identify which ad creative is performing best?","Compare comparable audiences and placements over adequate sample; evaluate downstream outcomes, not just clicks."],
 ["A campaign performs well for clicks but poorly for sales. What do you do?","Examine intent, landing experience, offer, conversion tracking, follow-up and targeting; test hypotheses."],
 ["How would you design a content plan for a new education product?","Identify audience needs, learning benefits and proof, define pillars and formats, publish and measure meaningful actions."],
 ["What is attribution, and why is it uncertain?","Assign observed conversion credit to touchpoints; tracking gaps and multiple channels limit causal certainty."],
 ["How would you allocate a limited advertising budget?","Define goals, choose testable segments, establish caps, measure conversion quality and reallocate using evidence."],
 ["What are useful measures for an email campaign?","Delivery, meaningful clicks, conversion, unsubscribes and complaints; open rates can be affected by privacy features."],
 ["How do you avoid misleading marketing claims?","Use supported evidence, qualify limitations and terms, avoid guarantees, review audience and applicable advertising standards."],
 ["How would you improve organic search performance?","Understand search intent, publish high-quality helpful content, optimise accessible technical structure and measure outcomes."],
 ["An A/B test shows a small difference. How would you decide next steps?","Assess sample size and uncertainty, practical impact, experiment integrity and whether replication is worthwhile."],
 ["Explain retargeting in simple terms.","Show relevant messages to previous visitors under privacy/consent rules; manage frequency and exclude inappropriate audiences."],
 ["How would you report campaign results to a founder?","Connect objective, spend and outcomes; explain attribution caveats, what was learned and concrete next experiments."]
],
[
 ["Describe the difference between authentication and authorisation.","Authentication verifies identity; authorisation checks permissions for each resource/action; enforce server-side."],
 ["How would you investigate a slow API endpoint?","Measure latency and trace components, check queries, network and contention, reproduce representative load and verify improvement."],
 ["What is idempotency and why does it matter for payment callbacks?","Repeated equivalent operations must not duplicate effects; use verified event IDs and atomic state changes."],
 ["How would you design a database migration safely?","Use backward-compatible additive changes, test on representative data, plan deployment order, monitor and retain rollback options."],
 ["What is the difference between a unit and integration test?","Unit tests examine isolated behaviour; integration tests verify components and external boundaries work together."],
 ["How would you protect an API from abusive requests?","Authenticate, authorise, validate size/input, rate-limit and monitor; use quotas and fail closed for sensitive actions."],
 ["What do you consider in accessible frontend design?","Keyboard and screen reader semantics, labels, contrast, focus, responsive layout and reduced motion."],
 ["How would you debug an intermittent production issue?","Capture context and correlation, inspect logs/traces, identify patterns, reproduce safely and add regression coverage."],
 ["Why are environment variables used for credentials?","Keep secrets out of source and browser bundles; scope, rotate and avoid printing them."],
 ["Explain how a race condition can affect inventory or credit balances.","Concurrent reads/writes may violate invariants; use transactions, locks or atomic conditional updates."],
 ["How would you handle errors in an asynchronous job?","Use bounded retry with backoff, idempotency, monitoring and failure storage; expose accurate status."],
 ["What is an index and when can it be harmful?","Speeds supported queries at storage/write cost; select from actual query plans and workload, avoid unnecessary indexes."],
 ["How do you review a feature before production deployment?","Review security and correctness, tests, migration order, preview, rollback and post-deploy verification."],
 ["How would you safely change a public API schema?","Use backwards-compatible additions, document versioning, test consumers and deprecate with notice."],
 ["Explain how you would design a mobile-friendly learning page.","Prioritise tasks, responsive layout, readable controls, accessible interaction, network resilience and real-device QA."]
],
[
 ["How would you manage an executive's changing calendar?","Verify priorities, dependencies and time zones; communicate changes, avoid conflicts and maintain confidentiality."],
 ["What would you include in meeting minutes?","Record decisions, actions, owners and deadlines with concise context; circulate approved notes."],
 ["How do you prioritise emails arriving at the same time?","Assess urgency, impact, deadlines and authority; triage, acknowledge and escalate using agreed workflow."],
 ["How would you introduce a new filing system?","Map needs, define naming and access/retention, migrate controlled copies, train users and review effectiveness."],
 ["A document contains conflicting figures. What do you do?","Check authoritative data and version, resolve discrepancy with owner, document correction and obtain approval."],
 ["How would you coordinate an event with limited budget?","Define objective, constraints, schedule and vendors, compare options, obtain approvals and monitor costs."],
 ["What makes an effective administrative handover?","Include priorities, recurring work, contacts, controlled access, pending decisions, deadlines and clear instructions."],
 ["How do you manage sensitive HR or client records?","Use authorised access and secure storage, minimise sharing, follow retention and escalation policies."],
 ["A colleague requests urgent information outside their permission. How do you respond?","Verify need and authority, do not disclose without approval, suggest appropriate contact and document if needed."],
 ["How would you monitor office supply purchases?","Maintain accurate inventory, reorder thresholds and approved suppliers, reconcile invoices and prevent duplicate orders."],
 ["How would you improve turnaround time for routine requests?","Map steps and demand, standardise templates, clarify owners, remove unnecessary handoffs and measure outcomes."],
 ["Describe your approach to spreadsheet quality control.","Validate data entry, check formulas/totals, reconcile sources, manage versions and protect sensitive cells."],
 ["How would you deal with two managers assigning urgent incompatible tasks?","Clarify priorities and deadlines, communicate constraints, agree a decision and update stakeholders."],
 ["What would you do if a deadline is likely to be missed?","Inform owner early, explain status and blockers, offer realistic options, adjust plan and record commitments."],
 ["How do you keep routine processes consistent during staff absence?","Maintain current procedures, cross-train, share authorised handovers, set reminders and monitor handoff quality."]
]
];
const competency:readonly Pair[]=[
 ["Describe a time you worked under pressure.","Use a specific situation, priorities, actions, result and reflection; show how quality was protected."],
 ["Tell me about a time you disagreed with a colleague.","Explain the disagreement respectfully, evidence used, discussion, resolution and learning."],
 ["Describe a time you improved a process.","Quantify the initial problem, your change, how it was tested, outcome and sustainability."],
 ["Tell me about a mistake you made and how you corrected it.","Own the mistake, describe correction and prevention, and show learning rather than blaming others."],
 ["Describe how you learned a new skill quickly.","Show the learning plan, practice, feedback, application and measurable improvement."],
 ["Describe a time you handled competing priorities.","Clarify criteria, constraints, stakeholder communication, choices and outcome."],
 ["Tell me about a time you helped a team meet its objective.","Describe your specific contribution, collaboration and evidence of shared results."],
 ["Describe a time you challenged a decision constructively.","Identify risk or evidence, raise respectfully through appropriate channels and describe outcome."],
 ["Tell me about a situation where you did not have enough information.","Clarify unknowns, gather evidence, assess options, communicate uncertainty and decide within authority."],
 ["Describe a time you delivered an excellent service.","Show understanding of needs, specific actions, outcome and feedback."],
 ["Tell me how you respond to changing requirements.","Use an example of adaptability, prioritisation, communication and outcome."],
 ["What development area are you working on?","State a genuine relevant development area, current steps and evidence of progress."]
];
export function roleInterviewBank(role:number):Pair[]{
 if(role===customCareerId)return [...competencyInterviewBank];
 const expanded=expandedCareerQuestions(role);if(expanded)return expanded;
 if(!roles[role])return [];
 return [...roles[role].slice(1).map((q,i)=>[q,roleGuidance[role][i]] as Pair),[extraQuestions[role][0],extraQuestions[role][1]],[extraQuestions[role][2],extraQuestions[role][3]],...further[role]];
}
export const competencyInterviewBank:Pair[]=[...generalQuestions.map((q,i)=>[q,generalGuidance[i]] as Pair),...competency];
export function interviewPool(role:number,mode:string,experienced:boolean):Pair[]{
 if(role===customCareerId)return [...competencyInterviewBank];
 const technical=roleInterviewBank(role);
 if(mode==="technical")return technical;
 if(mode==="competency")return competencyInterviewBank;
 if(experienced)return [...technical,...competencyInterviewBank];
 const mixed:Pair[]=[competencyInterviewBank[0]];
 for(let i=0;i<Math.max(technical.length,competencyInterviewBank.length-1);i++){if(technical[i])mixed.push(technical[i]);if(competencyInterviewBank[i+1])mixed.push(competencyInterviewBank[i+1]);}
 return mixed;
}
