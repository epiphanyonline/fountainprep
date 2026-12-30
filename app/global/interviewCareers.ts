import {roles} from "./questions";

export type InterviewPair=readonly [question:string,guidance:string];
type Career={name:string;group:string;questions:readonly InterviewPair[]};
const extraCareers:readonly Career[]=[
 {name:"Nursing & Midwifery",group:"Healthcare & Social Care",questions:[
 ["How would you respond if you noticed a patient's condition had changed unexpectedly?","Explain recognising change, checking within your competence, escalating promptly and documenting clearly."],
 ["How would you communicate with an anxious patient or family?","Listen, acknowledge concerns, explain what you can in accessible language, check understanding and involve appropriate colleagues."],
 ["Describe how you would manage competing patient needs during a busy shift.","Discuss prioritising safety, seeking support, communicating capacity and reviewing priorities; give a fictional example."],
 ["What would you do if you were concerned about a colleague's practice?","Describe immediate safety steps, respectful escalation through local reporting procedures and factual documentation."],
 ["How would you contribute to a safe clinical handover?","Summarise relevant changes, outstanding actions, risks and responsibilities; confirm receipt and clarify uncertainty."],
 ["How would you support a patient's dignity during personal care?","Discuss privacy, consent, preferences, respectful communication and promoting independence where appropriate."],
 ["Tell us how you would manage a difficult conversation about a patient's care.","Use active listening, appropriate boundaries, escalation to the responsible clinician and agreed next steps."],
 ["How do you maintain professional knowledge and reflect on your practice?","Describe a learning need, supervised development, feedback and application to safer care."]
 ]},
 {name:"Medicine & Clinical Practice",group:"Healthcare & Social Care",questions:[
 ["How would you manage uncertainty when assessing a patient?","Explain structured information gathering, recognising limits, consulting appropriate senior support and communicating uncertainty."],
 ["How would you explain a complex clinical issue to someone without medical knowledge?","Use plain language, assess understanding, address concerns and avoid promises beyond the evidence."],
 ["Describe how you would handle conflicting views within a multidisciplinary team.","Focus on patient goals, respectful evidence-based discussion, appropriate escalation and a documented plan."],
 ["What would you do if an error in care was identified?","Prioritise safety, raise concerns through local processes, communicate honestly within your role and reflect on prevention."],
 ["How would you balance workload when several patients require attention?","Show safety-focused prioritisation, delegation within competence, clear communication and reassessment."],
 ["How would you handle a patient's request for information you cannot disclose?","Explain confidentiality, consent, appropriate access and seeking guidance rather than making assumptions."],
 ["How would you contribute to a quality-improvement project?","Identify a measurable problem, involve the team, test a small change and review outcomes."],
 ["Tell us how you would seek feedback after a difficult clinical encounter.","Describe reflection, support, actionable feedback and a concrete learning plan."]
 ]},
 {name:"Physiotherapy & Allied Health",group:"Healthcare & Social Care",questions:[
 ["How would you establish meaningful rehabilitation goals with a patient?","Discuss listening to priorities, functional baseline, shared realistic goals, review measures and patient choice."],
 ["How would you adapt a session if a patient felt unable to complete the planned activity?","Recognise the concern, check safety within scope, adapt or stop as appropriate, involve colleagues and document."],
 ["How would you encourage someone who struggles to engage with rehabilitation?","Explore barriers without judgement, agree attainable goals and build collaborative motivation."],
 ["Describe how you would communicate progress to another professional.","Explain objective observations, patient goals, changes, risks and agreed follow-up."],
 ["How would you manage a referral outside your professional competence?","Clarify scope, seek supervision or refer through the appropriate pathway and communicate safely."],
 ["How would you measure the effectiveness of a rehabilitation programme?","Discuss relevant validated measures where available, functional outcomes, patient feedback and reviewing the plan."],
 ["How would you address a safety concern during a group session?","Prioritise safety, use local escalation procedures, coordinate the group safely and record the concern."],
 ["Describe how you would support a person's independence after discharge.","Explore their needs, identify relevant support, agree a feasible plan with the team and confirm understanding."]
 ]},
 {name:"Healthcare Support & Care Assistants",group:"Healthcare & Social Care",questions:[
 ["How would you support a person who was reluctant to receive care?","Respect choice, listen to concerns, explain the task, seek appropriate support and avoid forcing care."],
 ["What would you do if you noticed a new concern about someone's wellbeing?","Observe and record facts, report promptly to the appropriate professional and stay within your role."],
 ["How would you maintain privacy while helping someone with daily activities?","Ask permission, protect dignity, use appropriate communication and respect personal preferences."],
 ["How would you handle two people asking for help at the same time?","Assess immediate safety within your competence, communicate honestly, obtain help and follow priorities."],
 ["What would you do if you were asked to perform a task beyond your training?","Explain your limits, ask for supervision and avoid undertaking an unsafe or unauthorised task."],
 ["How would you support someone who has difficulty communicating?","Use their preferred accessible communication, give time, check understanding and involve support appropriately."],
 ["Describe how you would raise a safeguarding concern.","Provide factual observations through the designated safeguarding route and avoid investigating independently."],
 ["How would you pass on important information at the end of a shift?","Share observations, completed tasks and outstanding concerns with authorised colleagues using local procedures."]
 ]},
 {name:"Pharmacy & Pharmaceutical Services",group:"Healthcare & Social Care",questions:[
 ["How would you respond to a discrepancy in a medication request?","Pause the process, verify through authorised sources, obtain appropriate professional advice and document."],
 ["How would you explain a pharmacy process to a concerned customer?","Listen, use clear language and refer clinical questions to the appropriate qualified professional."],
 ["How would you protect confidentiality at a busy pharmacy counter?","Use discreet communication, verify authority and follow approved handling of information."],
 ["What would you do if stock records and physical stock did not agree?","Check records, identify the discrepancy, secure affected stock and report through the relevant procedure."],
 ["How would you prioritise tasks during a period of high demand?","Balance safety-critical work, expected times, team coordination and accurate communication."],
 ["How would you respond to a suspected error before a product is supplied?","Stop the supply, escalate to the responsible professional and follow the incident procedure."],
 ["How would you handle a question outside your knowledge or role?","Be transparent about limits and obtain reliable guidance through the appropriate professional."],
 ["What would you do to improve the quality of a repeat pharmacy process?","Map the existing workflow, identify sources of error, agree standards and monitor results."]
 ]},
 {name:"Social Work & Safeguarding",group:"Healthcare & Social Care",questions:[
 ["How would you build trust with a person who is hesitant to engage with services?","Use transparent communication, listen without judgement, explain boundaries and agree next steps."],
 ["What would you do if someone disclosed a concern about abuse?","Listen, record accurately, avoid promises of secrecy and follow appropriate safeguarding procedures."],
 ["How would you handle disagreement between a family and a professional team?","Centre the person's needs, distinguish facts from assumptions and seek a safe collaborative resolution."],
 ["How would you prioritise a complex caseload?","Consider urgency, risk, deadlines and support, document the rationale and review as new information arrives."],
 ["How would you promote a person's voice in a multi-agency meeting?","Prepare accessible information, understand preferences, enable participation and reflect decisions accurately."],
 ["Describe how you would manage professional boundaries.","Explain role clarity, confidentiality, supervision, respectful communication and appropriate referrals."],
 ["How would you reflect on the effect of bias in your work?","Discuss checking assumptions, listening to diverse perspectives, using evidence and seeking feedback."],
 ["How would you respond when resources do not meet a person's needs?","Identify needs and alternatives, communicate limits honestly, escalate concerns and review the plan."]
 ]},
 {name:"Teaching & Education",group:"Education & Research",questions:[
 ["How would you plan a lesson for learners with different starting points?","Identify learning goals, assess prior knowledge, differentiate support and use checks for understanding."],
 ["How would you respond when a learner repeatedly struggles with a concept?","Diagnose misconceptions, vary examples, scaffold practice and evaluate progress."],
 ["Describe how you would manage a disruptive classroom situation.","Use calm expectations, consistent proportionate responses, support and school procedures."],
 ["How would you assess whether your teaching was effective?","Combine formative checks, learner work, feedback and adjustment rather than relying on one score."],
 ["How would you communicate a learner's progress to a parent?","Provide specific evidence, strengths and next steps in constructive accessible language."],
 ["What would you do if a learner raised a safeguarding concern?","Listen without investigating, keep factual notes and report through the designated procedure."],
 ["How would you make lessons accessible for learners with differing needs?","Plan accessible materials, reasonable support, clear instructions and collaboration with relevant staff."],
 ["Tell us about how you would improve your own teaching practice.","Identify a question, seek observation or feedback, test a change and review learning evidence."]
 ]},
 {name:"Early Years & Teaching Assistants",group:"Education & Research",questions:[
 ["How would you help a child feel settled in an unfamiliar classroom?","Build a calm routine, use age-appropriate communication, observe needs and work with the teacher or family."],
 ["How would you support a small group without completing their work for them?","Ask prompts, model where appropriate, gradually reduce support and reinforce independence."],
 ["What would you do if a child told you something concerning?","Listen calmly, avoid leading questions, record facts and tell the designated safeguarding lead."],
 ["How would you support a child who finds transitions difficult?","Use predictable cues, preparation, reassurance and agreed strategies with the team."],
 ["How would you observe and record a child's progress?","Capture specific observations without judgement, respect confidentiality and share through approved channels."],
 ["How would you adapt a classroom activity to an individual child's needs?","Clarify the learning goal, adjust access and support, and coordinate with the responsible teacher."],
 ["How would you handle disagreement about an approach with a colleague?","Raise observations respectfully, follow the agreed plan and seek clarification through the appropriate lead."],
 ["How would you encourage inclusive play and participation?","Observe barriers, offer accessible choices, model respectful interactions and recognise individual preferences."]
 ]},
 {name:"Research & Higher Education",group:"Education & Research",questions:[
 ["How would you turn a broad research idea into a feasible question?","Review existing evidence, narrow the scope, define outcomes and consider available resources."],
 ["How would you choose a research method for an unfamiliar problem?","Link method to the question, compare strengths and limitations, and address ethics and feasibility."],
 ["What would you do if your findings contradicted your initial hypothesis?","Check data and methods, report results honestly, explore explanations and acknowledge uncertainty."],
 ["How would you manage sensitive research data?","Follow approvals, access controls, minimisation, consent and approved storage and retention."],
 ["Describe how you would handle disagreement about authorship or interpretation.","Clarify contributions, discuss evidence and refer to institutional policy if necessary."],
 ["How would you communicate a research finding to a non-specialist audience?","Explain the question, method, result, limitation and why it matters using plain language."],
 ["How would you monitor progress on a multi-stage research project?","Set milestones, risks, dependencies and regular review points; revise the plan transparently."],
 ["How would you ensure the reproducibility of your work?","Maintain documented methods, versioned analysis and appropriate sharing of materials."]
 ]},
 {name:"Human Resources & Recruitment",group:"Business & People",questions:[
 ["How would you design a fair shortlisting process?","Use role-related criteria, consistent evidence, documented decisions and an appropriate review process."],
 ["How would you handle a sensitive employee concern?","Listen neutrally, clarify confidentiality limits, record relevant facts and follow established procedures."],
 ["How would you support a manager with a performance concern?","Establish expectations and evidence, encourage supportive feedback, consider policy and agree review points."],
 ["How would you measure whether recruitment is effective?","Link time, quality, candidate experience and retention indicators to the role and organisation."],
 ["How would you respond to a stakeholder who wanted to bypass a hiring process?","Clarify risk, explain the agreed controls, offer compliant alternatives and escalate if needed."],
 ["How would you improve onboarding for new starters?","Identify information and access gaps, assign responsibilities, establish milestones and collect feedback."],
 ["How would you approach an inconsistency in employee records?","Verify authorised sources, correct through approved channels and consider privacy and audit implications."],
 ["Tell us how you would implement a new people policy.","Plan stakeholder engagement, clear communication, manager support and evaluation."]
 ]},
 {name:"Sales & Business Development",group:"Business & People",questions:[
 ["How would you identify a promising new sales opportunity?","Understand target customers and needs, qualify fit, assess value and agree a next step."],
 ["How would you respond when a prospect says the price is too high?","Explore the objection, clarify value and alternatives honestly, and avoid inappropriate pressure."],
 ["How would you organise a sales pipeline?","Define clear stages, qualify opportunities, prioritise realistic actions and keep records accurate."],
 ["Describe how you would approach an important client meeting.","Research the organisation, prepare discovery questions, identify relevant value and agree follow-up."],
 ["How would you handle a client promise your team cannot meet?","Clarify the limitation promptly, correct expectations, agree feasible alternatives and protect trust."],
 ["How would you measure your sales performance beyond revenue?","Consider conversion, retention, pipeline health, customer outcomes and forecast accuracy."],
 ["What would you do if your forecast was significantly below target?","Analyse causes, prioritise qualified opportunities, adjust activity and communicate a realistic forecast."],
 ["How would you develop a long-term customer relationship?","Understand evolving needs, deliver commitments, share relevant value and seek feedback."]
 ]},
 {name:"Banking, Credit & Risk",group:"Finance & Legal",questions:[
 ["How would you assess a lending proposal?","Consider affordability, relevant financial evidence, repayment risks, policy and clear decision rationale."],
 ["What would you do if a customer's application information appeared inconsistent?","Check authorised evidence, clarify discrepancies and escalate through prescribed procedures."],
 ["How would you explain a declined application professionally?","Use approved information, communicate respectfully, avoid guarantees and explain available next steps."],
 ["How would you monitor the quality of a loan portfolio?","Track arrears, concentration, trends and early-warning indicators; report and investigate changes."],
 ["How would you balance service quality with credit controls?","Explain risk-based checks, timely communication, consistent policy and escalation when needed."],
 ["Describe how you would analyse an unusual change in repayment performance.","Validate data, segment the portfolio, explore drivers and propose proportionate follow-up."],
 ["How would you prevent conflicts of interest in lending decisions?","Disclose relevant conflicts, follow delegation and review controls, and maintain a clear record."],
 ["How would you handle a financially vulnerable customer?","Listen empathetically, avoid unsuitable promises, use approved support and escalation routes."]
 ]},
 {name:"Legal & Paralegal",group:"Finance & Legal",questions:[
 ["How would you organise documents for a matter with tight deadlines?","Establish a chronology, verify versions, record deadlines and maintain authorised access."],
 ["How would you research an unfamiliar legal issue for a supervisor?","Clarify the jurisdiction and question, consult reliable current sources, summarise uncertainty and seek review."],
 ["What would you do if a client asked you for advice outside your authority?","Explain your role, avoid unsupported advice and refer to the appropriate qualified professional."],
 ["How would you identify key risks in a large document bundle?","Use an issue list, cross-reference evidence, identify missing material and communicate priorities."],
 ["How would you protect confidential client information?","Follow secure handling, access restrictions, approved communication and reporting procedures."],
 ["How would you communicate a change to an important deadline?","Verify the change, notify the responsible people promptly and update the agreed tracking system."],
 ["Describe how you would handle conflicting instructions on a matter.","Clarify authority, confirm instructions, document uncertainty and seek appropriate supervision."],
 ["How would you check the accuracy of a drafted document?","Verify names, dates, references, consistency and required approvals against source materials."]
 ]},
 {name:"Public Sector & Civil Service",group:"Business & People",questions:[
 ["How would you make a balanced recommendation with limited public resources?","Clarify objectives, compare evidence, costs, risks and impacts; explain the rationale transparently."],
 ["How would you deliver a service fairly to people with different needs?","Identify barriers, apply consistent criteria, adapt access and monitor outcomes."],
 ["Describe how you would respond to conflicting stakeholder priorities.","Clarify common purpose, gather evidence, communicate trade-offs and escalate decisions appropriately."],
 ["How would you manage a politically sensitive request for information?","Remain impartial, clarify authority and confidentiality, follow established communication procedures."],
 ["How would you improve a service with long waiting times?","Map demand and process, identify bottlenecks, test realistic improvements and measure outcomes."],
 ["What would you do if an instruction appeared inconsistent with policy?","Check the policy, raise the concern respectfully, seek clarification and document decisions."],
 ["How would you prepare a briefing for senior decision-makers?","Summarise purpose, evidence, options, risks and a clear recommendation."],
 ["How would you demonstrate accountability for a missed deadline?","Communicate early, explain causes, propose corrective action and track the revised commitment."]
 ]},
 {name:"Procurement & Contract Management",group:"Operations & Industry",questions:[
 ["How would you assess competing supplier proposals?","Use agreed criteria, total cost, quality, delivery risk and transparent records."],
 ["How would you handle a supplier's failure to meet contractual expectations?","Verify the issue and relevant terms, communicate evidence, agree remedies through authorised routes and monitor."],
 ["How would you prepare for a procurement negotiation?","Clarify needs, market evidence, limits, alternatives and decision authority."],
 ["What would you do if a stakeholder preferred a supplier without a documented basis?","Explain the agreed process, identify relevant evidence and manage conflicts appropriately."],
 ["How would you measure supplier performance?","Agree relevant service, quality and delivery indicators, maintain records and review trends."],
 ["How would you assess whole-life cost rather than purchase price alone?","Consider acquisition, operation, maintenance, risk, transition and disposal assumptions."],
 ["How would you manage a contract renewal approaching its deadline?","Review obligations and performance, confirm options and approval timings, and prepare a documented plan."],
 ["How would you reduce procurement cycle time without weakening controls?","Identify delays, standardise routine steps, improve planning and monitor both efficiency and compliance."]
 ]},
 {name:"Supply Chain, Logistics & Transport",group:"Operations & Industry",questions:[
 ["How would you respond to a critical delivery delay?","Verify the cause and expected timing, assess impact, identify alternatives and update stakeholders."],
 ["How would you investigate persistent inventory discrepancies?","Reconcile system and physical counts, examine process errors, control corrections and monitor."],
 ["How would you balance stock availability and holding costs?","Consider demand variability, lead times, service targets and inventory risks."],
 ["How would you improve delivery-route planning?","Analyse demand, constraints, vehicle capacity and service commitments; compare practical alternatives."],
 ["What would you do if a supplier repeatedly missed delivery targets?","Review performance evidence, investigate causes and agree corrective actions and contingencies."],
 ["How would you select meaningful logistics performance indicators?","Use on-time delivery, accuracy, cost, damage and relevant service and safety indicators."],
 ["How would you manage an unexpected surge in demand?","Assess capacity, prioritise commitments, coordinate alternatives and communicate accurately."],
 ["How would you resolve a disputed delivery record?","Check authorised evidence, reconcile timestamps and records, involve responsible parties and document resolution."]
 ]},
 {name:"Operations & Service Management",group:"Operations & Industry",questions:[
 ["How would you identify a bottleneck in a service process?","Map flow, measure queues and handoffs, validate causes and test an improvement."],
 ["How would you plan staffing for variable demand?","Analyse demand patterns, skills, availability and service commitments; review assumptions."],
 ["How would you respond to a sudden service interruption?","Assess impact and safety, coordinate recovery, communicate expected updates and review causes."],
 ["How would you improve quality while reducing operating costs?","Identify waste without compromising outcomes, test changes and monitor quality and cost together."],
 ["How would you handle inconsistent performance across teams?","Compare measures fairly, investigate local causes, share effective practices and agree support."],
 ["How would you introduce a new operating procedure?","Involve users, pilot the change, train staff, document responsibilities and review effects."],
 ["How would you track whether an improvement was sustainable?","Set baseline and ongoing measures, assign ownership, gather feedback and adjust."],
 ["How would you manage a difficult operational escalation?","Clarify facts and authority, prioritise risk, coordinate actions and document outcomes."]
 ]},
 {name:"Engineering",group:"Operations & Industry",questions:[
 ["How would you investigate an unexpected equipment or system failure?","Secure safety, gather evidence, consult drawings and records, test hypotheses within approved procedures and document."],
 ["How would you validate a design against requirements?","Trace requirements to measurable checks, test assumptions, review results and obtain necessary approvals."],
 ["How would you manage a requested design change after work had started?","Assess effects on safety, performance, cost and schedule; use change control and communicate."],
 ["What would you do if a specification conflicted with observed site conditions?","Stop where appropriate, verify the discrepancy, seek authorised technical guidance and record."],
 ["How would you communicate technical risk to non-engineers?","Explain impact, likelihood, uncertainty, mitigation and decision options plainly."],
 ["How would you prioritise preventive maintenance work?","Use criticality, condition evidence, failure impacts and available resources within the maintenance plan."],
 ["How would you document a troubleshooting investigation?","Record observations, assumptions, approved tests, results, decisions and follow-up."],
 ["How would you demonstrate learning after a technical mistake?","Explain the issue, safety response, evidence-based correction, review and prevention steps."]
 ]},
 {name:"Construction & Facilities Management",group:"Operations & Industry",questions:[
 ["What would you do if you identified an unsafe condition on site?","Prioritise preventing exposure, follow the site reporting process and obtain authorised corrective action."],
 ["How would you coordinate several contractors working in the same area?","Plan access, dependencies, handovers, responsibilities and communication with the appropriate site leads."],
 ["How would you deal with a schedule delay caused by missing materials?","Confirm impact, evaluate authorised alternatives, update planning and communicate changes."],
 ["How would you verify that completed work meets requirements?","Use agreed specifications, inspection evidence, snagging records and competent approval."],
 ["How would you manage a complaint about building maintenance?","Record the issue, assess urgency, arrange authorised support and confirm resolution."],
 ["How would you approach a change to a construction scope?","Clarify the request, assess impacts and obtain approval before changing controlled work."],
 ["How would you organise preventive maintenance for a facility?","Assess asset condition and criticality, plan approved work, record completion and monitor performance."],
 ["How would you improve communication between site teams and clients?","Set clear reporting rhythms, explain progress and risks, and record decisions and commitments."]
 ]},
 {name:"IT Support & Service Desk",group:"Technology & Digital",questions:[
 ["How would you troubleshoot a user who cannot sign in?","Confirm scope, gather symptoms, check approved identity and service procedures, and avoid requesting passwords."],
 ["How would you prioritise a queue of support tickets?","Consider impact, urgency, security and service commitments; communicate updates and escalate appropriately."],
 ["How would you explain a technical problem to a non-technical user?","Use plain language, confirm their goal, offer clear steps and check whether the issue is resolved."],
 ["What would you do if several users reported the same outage?","Identify a potential incident, gather evidence, notify the appropriate team and communicate status."],
 ["How would you handle a suspected phishing report?","Follow security reporting procedures, preserve relevant evidence and avoid unsafe actions."],
 ["How would you document a ticket resolution?","Record symptoms, relevant checks, actions, validation and any follow-up without exposing secrets."],
 ["How would you approach an unfamiliar technical issue?","Use approved documentation, reproduce safely, consult colleagues and escalate when appropriate."],
 ["How would you improve a support knowledge base?","Identify frequent requests, write tested accessible guidance, review and keep it updated."]
 ]},
 {name:"Cybersecurity & Information Security",group:"Technology & Digital",questions:[
 ["How would you triage a suspected security incident?","Clarify scope and impact, preserve evidence, follow the incident process and escalate promptly."],
 ["How would you explain least privilege to a business stakeholder?","Describe limiting access to required duties, reviewing permissions and reducing unnecessary exposure."],
 ["How would you prioritise remediation of identified vulnerabilities?","Use severity, exposure, asset criticality, exploitation risk and feasible mitigation with owners."],
 ["How would you handle a request for an exception to a security control?","Assess business need, risk, compensating controls, approval authority and time-bound review."],
 ["How would you evaluate whether security awareness is effective?","Use appropriate aggregate indicators, feedback and changes in reporting behaviour without shaming individuals."],
 ["How would you communicate a security incident to non-technical leadership?","Explain known facts, uncertainty, impact, response actions and decisions required."],
 ["How would you review access for a departing employee?","Follow approved offboarding, verify revocation and ownership transfer and record completion."],
 ["How would you learn from a security incident?","Conduct a blameless review of timelines and control gaps, agree actions and measure completion."]
 ]},
 {name:"Product Management",group:"Technology & Digital",questions:[
 ["How would you decide which product feature to prioritise?","Clarify user needs and business outcomes, compare impact, effort, risk and evidence."],
 ["How would you validate a new product idea before building it?","Identify assumptions, interview users, prototype, define success and test cheaply."],
 ["How would you handle conflicting requests from stakeholders?","Align around outcomes, surface trade-offs, use a transparent decision framework and communicate."],
 ["What would you do if a feature launched but adoption was low?","Check instrumentation, segment usage, gather qualitative evidence and test targeted improvements."],
 ["How would you define success metrics for a new product?","Link metrics to user value, business outcomes and guardrails; establish baselines."],
 ["How would you manage an urgent defect alongside roadmap work?","Assess impact and risk, coordinate with engineering, decide trade-offs and communicate."],
 ["How would you make a product accessible to diverse users?","Include diverse user research, accessibility criteria, testing and iterative improvements."],
 ["How would you work with engineering on an uncertain delivery estimate?","Clarify scope and unknowns, agree discovery or milestones, and communicate ranges rather than false certainty."]
 ]},
 {name:"UX, UI & Graphic Design",group:"Technology & Digital",questions:[
 ["How would you start a redesign of a confusing user journey?","Understand goals, observe users, map friction, prioritise changes and test prototypes."],
 ["How would you choose between two interface designs?","Define evaluation criteria, test with representative users, consider accessibility and review evidence."],
 ["How would you incorporate accessibility into your design process?","Consider contrast, readable content, keyboard access, assistive technologies and real user testing."],
 ["How would you respond to feedback that conflicts with your design preference?","Clarify the underlying need, assess evidence, explore alternatives and explain trade-offs."],
 ["How would you keep a design system consistent across a product?","Define reusable components, usage guidance, ownership and review processes."],
 ["How would you explain the value of your design work to a stakeholder?","Connect decisions to user needs, measurable outcomes and practical constraints."],
 ["How would you design an interface when time for research is limited?","Identify assumptions, use available evidence, test critical risks quickly and note limitations."],
 ["How would you prepare a design for implementation?","Provide clear states, interactions, accessibility details and collaborate with developers on validation."]
 ]},
 {name:"Retail & Store Management",group:"Business & People",questions:[
 ["How would you handle a customer's complaint during a busy trading period?","Listen, clarify the issue, apply authorised remedies, coordinate assistance and confirm next steps."],
 ["How would you investigate unexplained stock loss?","Compare records, identify process gaps, follow reporting procedures and avoid unsupported accusations."],
 ["How would you manage staffing for a peak shopping period?","Plan demand, skills, breaks and contingency coverage while maintaining service standards."],
 ["How would you improve the performance of a department with low sales?","Review availability, traffic, conversion, feedback and displays; test measurable changes."],
 ["How would you respond to inconsistent cash handling?","Follow cash controls, reconcile discrepancies, report promptly and protect accurate records."],
 ["How would you coach a new colleague on customer service?","Model expected behaviour, offer supervised practice and specific feedback."],
 ["How would you handle a customer request outside store policy?","Communicate respectfully, explain authorised options and seek manager review when necessary."],
 ["How would you ensure a safe and inclusive shopping environment?","Identify accessibility and safety concerns, follow procedures and support respectful service."]
 ]},
 {name:"Hospitality, Tourism & Events",group:"Business & People",questions:[
 ["How would you respond to a guest whose reservation was incorrect?","Verify details, acknowledge inconvenience, identify available authorised options and communicate clearly."],
 ["How would you coordinate an event when a key supplier cancels?","Confirm critical needs, assess contingency options, coordinate stakeholders and track updates."],
 ["How would you manage guest expectations during a service delay?","Give honest updates, offer feasible support and avoid promises you cannot meet."],
 ["How would you handle competing requests from guests and colleagues?","Prioritise safety and service impact, delegate appropriately and communicate realistic timings."],
 ["How would you improve consistently poor guest feedback?","Identify recurring themes, validate causes, test service changes and monitor feedback."],
 ["How would you manage a check-in or arrivals queue?","Assess capacity, streamline routine steps, communicate expected waits and support accessibility."],
 ["What would you do if you identified a potential safety issue at an event?","Follow the venue's safety and escalation procedures, coordinate with responsible staff and document."],
 ["How would you train a team for a busy event?","Brief roles, service standards, communication routes and contingency plans; check readiness."]
 ]},
 {name:"Audit, Assurance & Internal Controls",group:"Finance & Legal",questions:[
 ["How would you plan an audit of a financial process?","Clarify objectives, map risks and controls, select proportionate evidence and agree scope."],
 ["How would you investigate a discrepancy between two financial records?","Reconcile source documents, identify timing and errors, validate findings and document adjustments through approval."],
 ["How would you assess the effectiveness of a control?","Understand its design, test operation using appropriate evidence and report limitations."],
 ["How would you communicate a significant finding to a manager?","Explain evidence, impact, cause, agreed action and follow-up respectfully."],
 ["What would you do if evidence was incomplete?","Request appropriate sources, consider alternative evidence, record limitations and escalate uncertainty."],
 ["How would you maintain independence when reviewing a familiar team?","Disclose conflicts, apply consistent evidence criteria and use appropriate review arrangements."],
 ["How would you prioritise recommendations?","Consider risk, impact, urgency, feasibility and clear ownership."],
 ["How would you verify that a corrective action had been completed effectively?","Review evidence, retest the relevant control, confirm ownership and monitor remaining risk."]
 ]},
 {name:"Insurance & Claims",group:"Finance & Legal",questions:[
 ["How would you review a newly reported claim?","Clarify relevant facts, identify policy and evidence requirements, check authority and communicate next steps."],
 ["How would you explain a complex policy term to a customer?","Use approved plain-language guidance, confirm understanding and refer interpretation outside your authority."],
 ["What would you do if claim details appeared inconsistent?","Check relevant evidence and handle concerns through approved procedures without unsupported allegations."],
 ["How would you manage a caseload with competing deadlines?","Prioritise obligations, customer needs, complexity and risks, and communicate progress."],
 ["How would you respond to a customer unhappy with a decision?","Listen, explain the authorised rationale, identify review or complaint routes and document."],
 ["How would you ensure accurate claims records?","Maintain factual evidence, clear decision rationale, secure storage and review controls."],
 ["How would you identify opportunities for improving claims handling?","Analyse delays, rework and customer feedback; test changes while preserving quality controls."],
 ["How would you handle information from several parties that conflicts?","Compare evidence, separate facts from assumptions and seek authorised clarification."]
 ]},
 {name:"Quality Assurance & Testing",group:"Technology & Digital",questions:[
 ["How would you design a test plan for an unfamiliar feature?","Clarify requirements and risks, identify test cases, environments, data and acceptance criteria."],
 ["How would you decide which defects require immediate action?","Assess impact, likelihood, reproducibility, severity and agreed release criteria."],
 ["How would you report an intermittent defect?","Record steps, environment, observations, frequency and evidence; collaborate to narrow the cause."],
 ["How would you balance automated and manual testing?","Choose automation for stable repeatable checks and manual exploration for uncertainty and experience."],
 ["How would you test a release with limited time?","Use risk-based priorities, critical flows, regression checks and transparent remaining risk."],
 ["How would you respond when a developer cannot reproduce your finding?","Compare environments and data, provide evidence, collaborate and refine the reproduction steps."],
 ["How would you measure the quality of a testing process?","Consider defect escape, coverage of important risks, feedback time and reliability."],
 ["How would you ensure tests remain maintainable as requirements change?","Keep test intent clear, simplify fixtures, review changes and retire obsolete cases."]
 ]},
 {name:"Communications & Public Relations",group:"Business & People",questions:[
 ["How would you plan communication for a new organisational initiative?","Identify objectives, audiences, message, channels, responsibilities and measures."],
 ["How would you handle an inaccurate public statement?","Verify facts, alert authorised leads, prepare a transparent correction and monitor response."],
 ["How would you adapt the same message for different audiences?","Understand needs and channels, maintain factual consistency and adjust language and detail."],
 ["How would you assess the impact of a communications campaign?","Use relevant reach, engagement, understanding and action measures against objectives."],
 ["How would you respond to a difficult media enquiry?","Clarify the request, verify facts, respect approvals and respond accurately within authority."],
 ["How would you develop an accessible public announcement?","Use plain language, inclusive formats, clear next steps and audience review."],
 ["How would you manage conflicting expectations from internal stakeholders?","Clarify purpose, surface trade-offs, agree approvals and keep communication consistent."],
 ["How would you protect confidential information while communicating transparently?","Distinguish public facts from restricted material and use appropriate approval routes."]
 ]},
 {name:"Customer Success & Account Management",group:"Business & People",questions:[
 ["How would you onboard a new business customer?","Clarify outcomes, stakeholders, timelines and support needs; agree milestones and check adoption."],
 ["How would you recognise an account at risk of leaving?","Review usage, feedback, unresolved issues and stakeholder changes; engage proactively."],
 ["How would you manage a customer escalation involving multiple teams?","Establish ownership, facts, impact and timelines, coordinate actions and communicate updates."],
 ["How would you prepare for a customer business review?","Gather outcome and usage evidence, discuss goals, risks, feedback and actionable next steps."],
 ["How would you respond to a request for functionality not available?","Understand the need, explain limitations honestly, explore feasible options and record feedback."],
 ["How would you measure customer success?","Connect adoption, outcomes, satisfaction, retention and service indicators to customer goals."],
 ["How would you rebuild trust after a missed commitment?","Acknowledge the issue, clarify causes, agree realistic corrective actions and follow through."],
 ["How would you handle competing requests across a portfolio?","Prioritise urgency, impact and commitments; set expectations and seek additional support if needed."]
 ]},
 {name:"Skilled Trades & Maintenance",group:"Operations & Industry",questions:[
 ["How would you respond to a maintenance job with an unclear fault description?","Clarify symptoms and safety implications, inspect within your training, consult approved information and document findings."],
 ["How would you prepare for a repair in an occupied building?","Confirm access, scope, safety precautions, authorisation, communication and appropriate protection of the area."],
 ["What would you do if a task required equipment you were not trained to use?","Stop and seek the correct qualified support or training rather than improvising."],
 ["How would you prioritise multiple urgent repair requests?","Assess safety, service interruption, agreed priorities, available skills and realistic time estimates."],
 ["How would you explain a repair outcome to a customer?","Describe the issue, work completed, any limitations, next steps and approved maintenance guidance in plain language."],
 ["How would you manage an unexpected requirement discovered during a job?","Record the finding, explain the impact, seek approved scope changes and agree next steps."],
 ["How would you check that a repair met the required standard?","Use approved checks and relevant specifications, obtain competent verification where needed and record completion."],
 ["How would you maintain accurate equipment and service records?","Log work, dates, parts, checks, outstanding issues and authorised sign-off consistently."]
 ]}
];

const existingGroups=["Technology & Digital","Business & People","Finance & Legal","Finance & Legal","Business & People","Business & People","Technology & Digital","Business & People","Technology & Digital","Business & People"] as const;
// Append only: established role IDs remain stable for saved progress and links.
export const interviewCareers=[...roles.map((r,i)=>({name:r[0],group:existingGroups[i]})),...extraCareers.map(({name,group})=>({name,group})),{name:"Other career / my own job title",group:"Other"}];
export const customCareerId=interviewCareers.length-1;
export const interviewCareerGroups=Array.from(new Set(interviewCareers.map(c=>c.group))).map(group=>({group,careers:interviewCareers.flatMap((c,id)=>c.group===group?[{name:c.name,id}]:[])}));
export function expandedCareerQuestions(role:number):InterviewPair[]|undefined{
 return role>=roles.length&&role<customCareerId?[...extraCareers[role-roles.length].questions]:undefined;
}
