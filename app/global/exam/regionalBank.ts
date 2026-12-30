import type {StudyModule} from "@/features/ai-tutor/coursePractice";
import type {MockQuestion} from "../mockBank";
import {expandedAcademic} from "../curriculum";
import {comprehensionModules} from "./schoolBank";
import {examSubjects,type ExamSubject,type RegionalExamId} from "./catalogue";

type Row=readonly [prompt:string,answer:string,distractors:readonly string[],explanation:string];
const number=(prompt:string,answer:number,wrong:number[],explanation:string,unit=""):Row=>{
 const format=(n:number)=>String(Math.round(n*10000)/10000)+unit;
 const correct=format(answer), alternatives=Array.from(new Set(wrong.map(format))).filter(x=>x!==correct);
 for(let d=1;alternatives.length<3;d++){const next=format(answer+d);if(next!==correct&&!alternatives.includes(next))alternatives.push(next);}
 return [prompt,correct,alternatives.slice(0,3),explanation];
};
function module(id:string,title:string,method:string,example:string,rows:readonly Row[]):StudyModule{
 return {id,title,method,example,questions:rows.map(([prompt,correct,wrong,explanation],i)=>{
  const choices=[correct,...wrong],shift=(i+id.length)%4;
  return {id:id+"-"+i,prompt,options:choices.map((_,n)=>({id:String(n),text:choices[(n+shift)%4]})),correctId:String((4-shift)%4),explanation};
 })};
}
const variants=(fn:(n:number)=>Row[])=>Array.from({length:6},(_,i)=>fn(i+2)).flat();
const ratio=module("reg-ratio","Ratio, percentages and proportional reasoning","Find the unit rate before scaling. A percentage change is measured relative to the original quantity. Keep units consistent.","A 20% reduction on 80 gives 80 × 0.80 = 64.",variants(n=>[
 number(`A recipe uses ${n*3} cups of flour for ${n*2} portions. How many cups are required for ${n*4} portions?`,n*6,[n*3,n*4,n*8],`Each portion needs 1.5 cups; multiply by ${n*4}.`),
 number(`A jacket costs ${n*20} in local currency. It is reduced by 15%. What is the sale price?`,n*17,[n*3,n*23,n*15],`Multiply ${n*20} by 0.85.`),
 number(`Share ${n*11} tokens in the ratio 4:7. How many go to the larger group?`,n*7,[n*4,n*11,n*6],`There are 11 parts, each worth ${n}; 7 parts = ${n*7}.`)
]));
const algebra=module("reg-linear","Linear equations and functions","Undo operations on both sides to isolate the unknown. In y=mx+b, m is the slope and b is the vertical intercept.","3x+5=20 gives 3x=15, so x=5.",variants(n=>[
 number(`Solve ${n}x + ${n+3} = ${n*(n+2)+n+3}.`,n+2,[n+3,n+1,n],`Subtract ${n+3}, then divide ${n*(n+2)} by ${n}.`),
 number(`A service charges a fixed fee of ${n+4} plus ${n} per hour. What is the charge for 7 hours?`,8*n+4,[7*n,7*n+4,8*n],`Total = ${n+4} + 7×${n}.`),
 number(`A straight line passes through (2, ${n*2+1}) and (5, ${n*5+1}). Find its gradient.`,n,[n+1,n*3,n-1],`Gradient = change in y / change in x = ${3*n}/3.`)
]));
const measure=module("reg-measure","Measurement, geometry and scale","Use a consistent unit. Area scales as the square of the scale factor; the Pythagorean theorem applies to right triangles.","A right triangle with legs 6 and 8 has hypotenuse √(36+64) = 10.",variants(n=>[
 number(`A rectangular garden is ${n+5} m long and ${n} m wide. What is its area?`,n*(n+5),[4*n+10,2*n*(n+5),n*(n+4)],`Area = length × width.`," m²"),
 number(`A right triangle has perpendicular sides ${3*n} cm and ${4*n} cm. Find the hypotenuse.`,5*n,[7*n,4*n,6*n],`√((3n)²+(4n)²)=5n, with n=${n}.`," cm"),
 number(`A map uses 1 cm for 2 km. Two places are ${n+2} cm apart on the map. What is the actual distance?`,2*(n+2),[n+2,4*(n+2),2*n],`Multiply the map distance by 2 km per cm.`," km")
]));
const stats=module("reg-data","Data, statistics and probability","The mean equals total divided by count. For equally likely outcomes, probability is favourable outcomes divided by all possible outcomes. Distinguish the sample from the population.","For 4, 7 and 10 the mean is (4+7+10)/3 = 7.",variants(n=>[
 number(`The scores are ${n}, ${n+3}, ${n+6}, ${n+11}. Find their mean.`,n+5,[n+3,n+6,n+20],`Sum = ${4*n+20}; divide by 4.`),
 number(`A bag has ${n} blue counters and ${3*n} green counters. What percentage of counters are blue?`,25,[20,75,33],`Blue fraction is ${n}/${n*4}=1/4=25%.`,"%"),
 number(`An experiment has values ${n+2}, ${n+7}, ${n+12}, ${n+20}. Find the range.`,18,[20,10,7],`Range = largest minus smallest = ${n+20} − ${n+2}.`)
]));
const quadratic=module("reg-quadratic","Quadratics, functions and sequences","A factored quadratic equals zero when either factor is zero. Evaluate functions by substituting the input. A sequence with constant difference is arithmetic.","x²−5x+6=(x−2)(x−3); the roots are 2 and 3.",variants(n=>[
 number(`Find the smaller root of x² − ${2*n+3}x + ${n*(n+3)} = 0.`,n,[n+3,-n,n+1],`Factor as (x−${n})(x−${n+3}). The smaller root is ${n}.`),
 number(`For f(x)=x²−${n}x+3, calculate f(${n+2}).`,2*n+7,[n+5,2*n+4,n*n+7],`Substitute x=${n+2}: (n+2)²−n(n+2)+3=2n+7.`),
 number(`An arithmetic sequence begins ${n}, ${n+4}, ${n+8}. Find its tenth term.`,n+36,[n+40,n+32,n+10],`Term 10 = first term + 9×4.`)
]));
const trig=module("reg-trig","Trigonometry and coordinate geometry","For a right triangle, sine is opposite/hypotenuse and cosine is adjacent/hypotenuse. Use the distance formula for coordinates.","In a 3-4-5 triangle, the sine of the angle opposite 3 is 3/5.",variants(n=>[
 number(`A right triangle has legs ${3*n} and ${4*n}. What is the sine of the angle opposite the shorter leg?`,0.6,[0.8,0.75,0.5],`The hypotenuse is ${5*n}; opposite/hypotenuse = 3/5.`),
 number(`Find the distance between (1,2) and (${1+3*n},${2+4*n}).`,5*n,[7*n,3*n,4*n],`Distance = √((3n)²+(4n)²) = ${5*n}.`),
 number(`Find the x-coordinate of the midpoint of (${n},4) and (${n+8},10).`,n+4,[n+8,n+2,2*n+8],`Average the x-coordinates: (${n}+${n+8})/2.`)
]));
const calculus=module("reg-derivative","Differentiation and rates of change","Differentiate each power using d(xⁿ)/dx = nxⁿ⁻¹. Set the first derivative to zero to find stationary points; classify using the second derivative or sign changes.","For f(x)=3x²−12x+5, f′=6x−12 and the minimum is at x=2.",variants(n=>[
 number(`For f(x)=${n}x²+3x−5, find f′(2).`,4*n+3,[2*n+3,4*n,2*n+6],`f′(x)=${2*n}x+3; substitute x=2.`),
 number(`At what x does f(x)=x²−${2*n}x+1 have a stationary point?`,n,[2*n,-n,n+1],`Solve f′=2x−${2*n}=0.`),
 number(`A particle has displacement s(t)=${n}t³ metres. Find its velocity at t=2 seconds.`,12*n,[8*n,6*n,4*n],`v=ds/dt=${3*n}t², so v(2)=${12*n}.`," m/s")
]));
const integral=module("reg-integral","Integration and areas","Integrate xⁿ to xⁿ⁺¹/(n+1) when n≠−1. Evaluate definite integrals by subtracting the antiderivative at the lower limit from the upper limit.","∫ from 0 to 2 of 3x² dx = [x³]₀² = 8.",variants(n=>[
 number(`Evaluate the definite integral of ${2*n}x from x=0 to x=3.`,9*n,[6*n,18*n,3*n],`Antiderivative: ${n}x². At 3 minus at 0 = ${9*n}.`),
 number(`Evaluate the integral of ${3*n}x² from 1 to 2.`,7*n,[8*n,6*n,3*n],`Antiderivative: ${n}x³. Difference = ${n}(8−1).`),
 number(`Find the area under y=${n}x+${n} between x=0 and x=2.`,4*n,[2*n,6*n,3*n],`Use ∫(nx+n) dx = nx²/2+nx; evaluate from 0 to 2.`)
]));
const exp=module("reg-exponents","Exponents, logarithms and growth","Apply index laws; logₐ b is the power to which a must be raised to obtain b. In exponential growth, multiply by a fixed factor per step.","log₂ 32 = 5 because 2⁵=32.",variants(n=>[
 number(`Solve 2ˣ = ${2**n}.`,n,[n+1,n-1,2*n],`2 to the power ${n} equals ${2**n}.`),
 number(`A population starts at ${100*n} and grows by 10% each year. What is the population after two years, using the mathematical model?`,121*n,[120*n,110*n,122*n],`Multiply by 1.1² = 1.21.`),
 number(`Evaluate log₃(${3**n}).`,n,[n+1,n-1,3*n],`3^${n} = ${3**n}.`)
]));
const motion=module("reg-motion","Motion, forces and momentum","Use v=u+at for constant acceleration; F=ma for resultant force; momentum is mass times velocity.","A 4 kg object accelerates at 3 m/s²; resultant force is 12 N.",variants(n=>[
 number(`A ${n} kg trolley accelerates at 4 m/s². Find the resultant force.`,4*n,[n+4,2*n,8*n],`F=ma = ${n}×4.`," N"),
 number(`An object starts at ${n} m/s and accelerates at 2 m/s² for 5 seconds. Find its final speed.`,n+10,[n+5,n+2,n*10],`v=u+at=${n}+2×5.`," m/s"),
 number(`A ${n} kg cart travels at 6 m/s. Calculate its momentum.`,6*n,[3*n,12*n,n+6],`p=mv=${n}×6.`," kg m/s")
]));
const circuit=module("reg-circuit","Electricity, resistance and power","Use V=IR, P=VI; series resistances add, parallel current divides. Always use consistent SI units.","A 12 V potential difference across 4 Ω produces a 3 A current.",variants(n=>[
 number(`A ${n} Ω resistor carries 3 A. Find the potential difference.`,3*n,[n+3,n/3,6*n],`V=IR=3×${n}.`," V"),
 number(`Two resistors of ${n} Ω and ${n+3} Ω are connected in series. Find the total resistance.`,2*n+3,[n+3,n*2,n*(n+3)],`Series resistances add.`," Ω"),
 number(`A device operates at ${n*4} V with a current of 2 A. Find its electrical power.`,8*n,[4*n,2*n,16*n],`P=VI=${4*n}×2.`," W")
]));
const waves=module("reg-waves","Waves and energy transfer","Wave speed v=fλ; period T=1/f. Kinetic energy is ½mv². Energy is conserved in a closed system.","Frequency 5 Hz and wavelength 3 m give wave speed 15 m/s.",variants(n=>[
 number(`A wave has frequency ${n*5} Hz and wavelength 2 m. Find its speed.`,10*n,[5*n,2*n,20*n],`v=fλ = ${5*n}×2.`," m/s"),
 number(`A ${n} kg object travels at 4 m/s. Calculate its kinetic energy.`,8*n,[16*n,4*n,2*n],`KE=½×${n}×4².`," J"),
 number(`A machine transfers ${n*100} J of energy in 5 seconds. Find its average power.`,20*n,[5*n,100*n,50*n],`P=energy/time = ${100*n}/5.`," W")
]));
const fields=module("reg-fields","Fields, oscillations and experimental reasoning","Electric fields exert force on charge, while gravitational fields exert force on mass. In simple harmonic motion a=−ω²x. State measurement uncertainty with appropriate units.","A 0.002 C charge in a 100 N/C field experiences a force of 0.2 N.",variants(n=>[
 number(`A charge of 0.002 C is placed in a uniform electric field of ${100*n} N/C. Find the magnitude of its force.`,0.2*n,[2*n,0.1*n,0.4*n],`F=qE=0.002×${100*n}.`," N"),
 number(`An oscillator has angular frequency ${n} rad/s and displacement 0.2 m. Find the magnitude of its acceleration.`,0.2*n*n,[0.2*n,n*n,0.4*n*n],`|a|=ω²|x|=${n}²×0.2.`," m/s²"),
 number(`A length is recorded as ${10*n} cm with absolute uncertainty 1 cm. Find its percentage uncertainty (to two decimal places).`,Math.round(1000/n)/100,[n,10*n,1],`Percentage uncertainty = 1/(${10*n}) ×100 = ${Math.round(1000/n)/100}%.`,"%")
]));
const evidence=module("reg-evidence","Reading comprehension and evidence","Read for the central claim, then identify the detail or inference supported by the text. Avoid answers that exaggerate the available evidence.","If a study reports a correlation but does not control other factors, it does not establish causation.",[
 ["A school provided reusable water bottles to students. After two months, discarded plastic bottles fell by 40%, but the school also introduced more water fountains. Which conclusion is best supported?","The combined changes were associated with less plastic waste",["Water fountains cannot affect waste","The bottles alone caused the entire reduction","Plastic waste was eliminated"],"Two changes occurred; their separate effects cannot be isolated."],
 ["An urban garden expanded its growing area, yet total vegetable production fell during a dry summer. What does the contrast illustrate?","A larger growing area does not guarantee a higher yield",["Dry weather improves all harvests","The garden reduced its growing area","Vegetables no longer grow in cities"],"The passage contrasts greater area with lower output."],
 ["A museum surveyed 120 visitors on Saturday and found that most preferred evening events. What limits this finding?","Visitors on other days may have different preferences",["A survey can never measure preferences","The survey included every resident","Evening events are always popular"],"A Saturday sample may not represent all visitors."],
 ["A town tested brighter street lighting in two neighbourhoods. Residents reported feeling safer, but the town had not yet compared incident records. What remains unanswered?","Whether recorded incidents changed",["Whether residents were surveyed","Whether lighting was tested","Whether there are two neighbourhoods"],"Perceived safety and observed incidents are different measures."],
 ["A report states that a new library branch increased membership, especially among residents who previously travelled far. Which detail best supports the explanation that access matters?","The rise was greatest among residents formerly living far from a library",["The branch has shelves","The report was published","Library membership is voluntary"],"Distance is directly relevant to access."],
 ["Researchers found that seedlings in shaded plots grew taller but produced fewer leaves than those in sunny plots. Which statement accurately summarises the result?","Height and leaf production changed in different directions",["Shade improved every growth measure","Sunny plots produced no leaves","All seedlings grew identically"],"The result depends on which measure is considered."],
 ["A community radio station began broadcasting local job adverts, then received more calls. Its manager noted that a promotional campaign ran at the same time. Why mention the campaign?","It offers another possible explanation for the rise in calls",["It proves the adverts caused fewer calls","It shows the station never broadcasts","It rules out every other explanation"],"The campaign is a potential confounding factor."],
 ["A writer argues that repair cafés reduce waste while teaching skills. Which observation would best support both claims?","Items were returned to use and attendees learned repair techniques",["Cafés served tea","Participants arrived at different times","A repair shop opened in another city"],"The observation directly supports both waste reduction and learning."],
 ["A coach changed training schedules based on athletes' feedback. Attendance improved, though performance results varied. Which headline is most accurate?","Training change improves attendance; performance outcomes differ",["New training guarantees success","Athletes stop attending","Feedback has no value"],"The headline reflects both findings without overclaiming."],
 ["A bus route is popular at peak hours but rarely used at midday. Which proposal most directly addresses the evidence?","Adjust the frequency to match demand at different times",["Remove every bus permanently","Ignore passenger counts","Run all services only at midday"],"Match service provision to measured demand."],
]);
const language=module("reg-language","Grammar, punctuation and sentence structure","Check subject–verb agreement, tense consistency and logical modifiers. Use punctuation to mark sentence boundaries. Choose precise wording.","The list of supplies is on the desk: the subject is 'list', not 'supplies'.",[
 ["Choose the sentence with correct subject–verb agreement.","The collection of maps belongs to the library.",["The collection of maps belong to the library.","The collection of maps have belong to the library.","The collection of maps were belong to the library."],"The singular subject 'collection' requires 'belongs'."],
 ["Choose the correct punctuation.","The rain stopped; the match resumed.",["The rain stopped, the match resumed.","The rain stopped the match resumed.","The rain stopped; and, the match resumed."],"A semicolon can join two closely related independent clauses."],
 ["Which sentence uses the modifier clearly?","After reviewing the figures, Maya corrected the report.",["After reviewing the figures, the report was corrected.","Reviewing the figures, a mistake was in the report.","After reviewing, the numbers were corrected by the report."],"Maya is the person who reviewed the figures."],
 ["Choose the correct verb.","By the time the guests arrived, the team had finished the preparations.",["By the time the guests arrived, the team finishes the preparations.","By the time the guests arrived, the team will finish the preparations.","By the time the guests arrived, the team has finishing the preparations."],"Past perfect marks an action completed before another past action."],
 ["Choose the sentence with correct parallel structure.","The workshop develops planning, communicating and problem-solving skills.",["The workshop develops planning, to communicate and problem-solving skills.","The workshop develops to plan, communicating and problems solved.","The workshop develops planning, communicates and problem-solving skills."],"The list uses three parallel forms."],
 ["Which sentence is complete?","Although the room was small, everyone found a seat.",["Although the room was small.","Because everyone found a seat.","While the room was small and quiet."],"The dependent clause is followed by an independent clause."],
 ["Which sentence makes clear that the students own the projects?","The students' projects were displayed in the hall.",["The student's projects were displayed in the hall.","The students projects' were displayed in the hall.","The students project were displayed in the hall."],"The apostrophe follows the plural noun 'students'."],
 ["Choose the correct word.","The new policy may affect attendance.",["The new policy may effect attendance.","The new policy may affects attendance.","The new policy may affected attendance."],"Affect means influence; the modal 'may' takes the base form."],
 ["Choose the clearest version.","The team met on Tuesday to discuss the results.",["On Tuesday the results to discuss the team met.","The team did a meeting for the discussing of the results on Tuesday.","The team was meeting to discussion results Tuesday."],"The sentence is concise and grammatically clear."],
 ["Choose the correct comparison.","This route is shorter than the coastal route.",["This route is more shorter than the coastal route.","This route is shortest than the coastal route.","This route is shorter to the coastal route."],"Use the comparative 'shorter than' for two items."],
]);
const organisation=module("reg-organisation","Vocabulary, transitions and organisation","Choose transitions by meaning: contrast, consequence, example or addition. Keep a paragraph focused on one central idea.","'However' introduces a contrast; 'therefore' introduces a result.",[
 ["The survey had a small sample. ___, its results should be interpreted cautiously.","Therefore",["Similarly","For example","Meanwhile"],"The second sentence is a consequence of the first."],
 ["The road was repaired on Monday. ___, heavy rain damaged a different section on Tuesday.","However",["Therefore","In other words","For this reason"],"The later damage contrasts with the repair."],
 ["The school introduced several accessibility measures. ___, it added ramps at the entrance.","For example",["On the contrary","Consequently","Nevertheless"],"The ramp is an example of the measures."],
 ["A passage describes how a river's flow changes throughout the year. Which title fits best?","Seasonal patterns in river flow",["The history of aircraft","A guide to city architecture","Why every river is identical"],"The title captures the central topic."],
 ["In the sentence 'The committee postponed the decision to obtain further evidence', what does postponed mean?","Delayed until a later time",["Approved immediately","Forgot permanently","Explained in detail"],"Postponed means delayed."],
 ["Which sentence best introduces a paragraph about reducing energy use?","Households can reduce energy waste through several practical changes.",["The sea is sometimes rough.","Many planets orbit stars.","A novel can have several chapters."],"The topic sentence introduces the paragraph's focus."],
 ["Which detail best supports the claim that shade can cool a playground?","Measurements at midday found shaded surfaces cooler than exposed ones.",["Some playground equipment is blue.","The playground opens at eight.","A nearby shop sells books."],"The measured comparison directly addresses temperature."],
 ["Which revision is most concise without changing the meaning? 'The meeting was postponed until a later time.'","The meeting was postponed.",["The meeting began late.","The meeting was cancelled.","The meeting changed location."],"Postponed already conveys delay."],
 ["A writer wants to compare two methods. Which transition is most suitable before describing their similarity?","Likewise",["Instead","Despite this","As a result"],"Likewise signals similarity."],
 ["In 'The evidence was tentative, so the researchers continued testing', tentative most nearly means:","Not yet certain",["Deliberately false","Completely verified","Unrelated to research"],"Further testing is consistent with an uncertain finding."],
]);
const foundation=[ratio,algebra,measure,stats];
const secondary=[...foundation,quadratic,trig];
const advanced=[quadratic,trig,calculus,integral,exp,stats];
const physicsCore=[motion,circuit,waves];
const readingWriting=[evidence,language,organisation,...comprehensionModules];
const secondaryEnglish=expandedAcademic("secondary","english");
const secondaryPhysics=expandedAcademic("secondary","physics");
export function regionalExamModules(exam:RegionalExamId,subject:ExamSubject):StudyModule[]{
 if(!examSubjects(exam).some(([id])=>id===subject))return [];
 if(subject==="mathematics"){
  if(exam==="a-level")return advanced;
  if(exam==="nsc")return [...secondary,calculus,exp];
  if(exam==="naplan"||exam==="bece-ghana")return foundation;
  if(exam==="sat"||exam==="act")return [...secondary,exp];
  return secondary;
 }
 if(subject==="physics"){
  if(exam==="a-level")return [...physicsCore,fields,...secondaryPhysics];
  if(exam==="nsc")return [...physicsCore,fields];
  return [...physicsCore,...secondaryPhysics];
 }
 if(subject==="english"){
  if(exam==="sat"||exam==="act"||exam==="osslt"||exam==="naplan"||exam==="bece-ghana")return readingWriting;
  return [...readingWriting,...secondaryEnglish];
 }
 return [];
}
export function regionalExamBank(exam:RegionalExamId,subject:ExamSubject):MockQuestion[]{
 return regionalExamModules(exam,subject).flatMap(m=>m.questions.map(q=>({...q,section:m.title})));
}
/** Three practice sets, balanced across topics, retaining original IDs. These are not official papers. */
export function regionalPaper(exam:RegionalExamId,subject:ExamSubject,form:number):MockQuestion[]{
 const modules=regionalExamModules(exam,subject).filter(m=>m.questions.length);
 const perTopic=Math.max(2,Math.min(4,Math.floor(30/Math.max(1,modules.length))));
 return modules.flatMap(m=>{
  const count=Math.min(perTopic,m.questions.length),start=(Math.max(0,form)*count)%m.questions.length;
  return Array.from({length:count},(_,i)=>({...m.questions[(start+i)%m.questions.length],section:m.title}));
 });
}
