import type {TutorQuestion} from "@/features/ai-tutor/pilotEngine";
import {examModules} from "@/features/ai-tutor/coursePractice";
import {chapterBank} from "./curriculum";
export type MockSubject="mathematics"|"english"|"physics"|"chemistry";
export type MockQuestion=TutorQuestion & {section:string;entryAnswers?:readonly string[]};
type Raw=[prompt:string,answer:string,w1:string,w2:string,w3:string,explanation:string];
function make(section:string,id:string,row:Raw,i:number):MockQuestion{
 const [prompt,answer,w1,w2,w3,explanation]=row,choices=[answer,w1,w2,w3],shift=i%4;
 return {id:section+"-"+id,prompt,section,options:choices.map((_,n)=>({id:String(n),text:choices[(n+shift)%4]})),correctId:String((4-shift)%4),explanation};
}
function numeric(section:string,id:string,prompt:string,n:number,wrong:number[],explanation:string,unit=""):MockQuestion{
 const distinct=[...new Set(wrong.filter(x=>x!==n&&Number.isFinite(x)))];for(let i=1;distinct.length<3;i++)if(!distinct.includes(n+i))distinct.push(n+i);
 const to=(x:number)=>String(Math.round(x*10000)/10000)+unit;
 return make(section,id,[prompt,to(n),to(distinct[0]),to(distinct[1]),to(distinct[2]),explanation],Number(id.match(/\d+$/)?.[0]??0));
}
const eng:Raw[]=[
 ["Choose the correct sentence.","Neither of the boys is late.","Neither of the boys are late.","Neither of the boys were late.","Neither boys is late.","Neither is singular in this construction."],
 ["The committee ___ reached its decision.","has","have been","are","were","The committee is treated as a single body here."],
 ["I wish I ___ more time yesterday.","had had","have","will have","am having","Past perfect expresses regret about the past."],
 ["She insisted ___ paying the bill.","on","at","in","of","Insist on is the correct collocation."],
 ["He is interested ___ economics.","in","on","at","of","Interested in is idiomatic."],
 ["The opposite of 'optimistic' is…","pessimistic","hopeful","logical","patient","Pessimistic expects bad outcomes."],
 ["Closest meaning of 'meticulous'.","very careful","careless","swift","angry","Meticulous means attentive to detail."],
 ["'The classroom was a beehive.' Figure of speech?","metaphor","simile","literal fact","onomatopoeia","It compares directly without like/as."],
 ["'The leaves danced in the wind.'","personification","hyperbole","literal fact","simile","Human action is attributed to leaves."],
 ["'I could eat a mountain of rice.'","hyperbole","metonymy","simile","literal fact","The statement exaggerates."],
 ["Choose the correct passive: They repaired the road.","The road was repaired.","The road repaired them.","The road is repair.","They were repaired.","Passive uses be + past participle."],
 ["Reported speech: She said, 'I am tired.'","She said that she was tired.","She said she is tire.","She says that I tired.","She said that she am tired.","Backshift and correct pronoun."],
 ["If it rains, we ___ indoors.","will stay","would have stayed","stayed yesterday","had stayed","First conditional: present + will."],
 ["If I were you, I ___ apologise.","would","will have","had","am","Second conditional uses would."],
 ["Choose the correct word: Please ___ me your pen.","lend","borrow","loaned yesterday","lent yesterday","Lend means give temporarily."],
 ["The money was shared ___ the five children.","among","between two","by at","onto","Among is appropriate for a group."],
 ["He speaks English ___ than his brother.","more fluently","fluentest","most fluently","fluent","Comparative adverb."],
 ["The student ___ book was lost reported it.","whose","whom","who is","which of","Whose indicates possession."],
 ["No sooner had we arrived ___ it started raining.","than","when","then","while","No sooner…than is the construction."],
 ["Hardly had she sat down ___ the bell rang.","when","than","because of","since yesterday","Hardly…when is idiomatic."],
 ["Choose the word with the opposite meaning of 'hostile'.","friendly","angry","aggressive","distant","Friendly contrasts with hostile."],
 ["Closest meaning of 'concur'.","agree","disagree","compete","remove","Concur means agree."],
 ["Which is correctly punctuated?","After lunch, we went home.","After lunch we, went home.","After lunch; we went home?","after lunch went we.","Introductory phrase followed by comma."],
 ["Which is a fragment?","Although the bus was late.","The bus was late.","We waited.","The driver apologised.","Although introduces a dependent clause."],
 ["A formal letter's opening should be…","appropriate to the recipient","a random joke","only slang","an unrelated quotation","Register should suit purpose and reader."],
 ["Choose the correct comparative.","This road is narrower than that one.","This road is narrowest than that one.","This road is more narrower.","This road is narrow than that one.","Narrower is the comparative."],
 ["Which word is a conjunction?","although","softly","table","bright","Although connects clauses."],
 ["In 'The test was straightforward', straightforward means…","easy to understand","physically straight","unfair","very long","Context determines meaning."],
 ["Choose the correct plural.","phenomena","phenomenons","phenomenas","phenomenae","Phenomena is the plural of phenomenon."],
 ["Choose the correct noun form of 'decide'.","decision","decisive","decidedly","decidingly","Decision is the noun."],
 ["The teacher advised us ___ revise carefully.","to","for","at","with","Advise someone to do something."],
 ["'By the time we arrive, the film ___.'","will have started","had start","start yesterday","have starting","Future perfect completion by arrival."],
 ["She is accustomed ___ early.","to waking","to wake yesterday","with wake","for woke","Accustomed to is followed by noun or gerund."],
 ["In 'Despite the rain, we played', despite indicates…","contrast","time","addition","cause alone","It signals action against expectation."],
 ["A person who writes poems is a…","poet","novelist always","chemist","editor only","Poets write poems."],
 ["Which word begins with a silent letter in standard English?","knife","table","book","desk","The initial k in knife is silent."],
 ["Which word has the same vowel sound as 'seat' in standard British English?","feet","sit","set","sat","Seat and feet contain the long /iː/ sound."],
 ["Choose the word with the opposite meaning of 'rigid'.","flexible","hard","fixed","strict","Flexible can bend; rigid cannot."],
 ["'Under no circumstances ___ leave the gate open.'","should you","you should always","you must always","should you always never","Fronted negative phrase triggers inversion."],
 ["In a persuasive essay, an example mainly…","supports a claim","replaces every argument","changes the topic","proves all possible cases","Evidence helps substantiate claims."]
];

const englishExtension:Raw[]=[
 ["Choose the correct form: The news ___ surprising.","is","are","were being","have","News is grammatically singular."],
 ["She will call as soon as she ___ home.","gets","will get","got yesterday","had gotten tomorrow","Use present simple after as soon as for future time."],
 ["Choose the correctly placed modifier.","Walking to school, Ada saw a bird.","Walking to school, a bird saw Ada.","Walking to school, the road was busy.","A bird was walking Ada to school.","The opening participial phrase modifies Ada."],
 ["Which sentence uses 'affect' correctly?","Rain may affect attendance.","Rain may affect on attendance.","The affect of rain is clear.","Attendance an affect rain.","Affect is commonly a verb meaning influence."],
 ["Which is closest to 'resilient'?","able to recover","easily defeated","unwilling to change","always silent","Resilience involves recovering from difficulty."],
 ["Which option uses the correct idiom?","They reached an agreement.","They reached to agreement.","They reached on agreement.","They reached into agreement.","Reach an agreement is the idiomatic form."],
 ["'Although the task was difficult, she completed it.' The main clause is…","she completed it","Although the task was difficult","the task","difficult","The main clause can stand independently."],
 ["Choose the correct word: I have ___ the book on the desk.","laid","lain","lay yesterday","lie","Lay takes an object: laid is its past participle."],
 ["Which connective signals a result?","therefore","however","although","meanwhile","Therefore introduces a consequence."],
 ["The plural of 'criterion' is…","criteria","criterions always","criteriones","criterium","Criteria is the usual plural of criterion."],
 ["'He has a heart of stone' suggests he is…","unfeeling","very athletic","made of stone","a doctor","This idiom describes lack of sympathy."],
 ["Choose the homophone of 'right'.","write","rate","road","root","Right and write have the same pronunciation."],
 ["Choose the properly punctuated question.","Where are you going?","Where are you going.","Where are you, going?","Where are? you going.","A direct question ends with a question mark."],
 ["'The project was postponed until June.' Postponed means…","delayed","cancelled forever","accelerated","completed","Postponing moves something to a later time."],
 ["Choose the correct possessive for several teachers.","The teachers' room","The teacher's room for many teachers","The teachers room","The teachers's room","Plural teachers ends in s, so the apostrophe follows it."],
 ["Which sentence is a request rather than an assertion?","Could you close the window?","The window is open.","It was cold yesterday.","I can close the window.","Could you… politely requests an action."],
 ["Choose the correct conjunction: He trained hard ___ he could improve.","so that","despite","unless","whereas only","So that introduces a purpose."],
 ["Which word is an adjective in 'The narrow road curves sharply'?","narrow","curves","sharply","road","Narrow describes the noun road."],
 ["Choose the correct reported question.","She asked where I lived.","She asked where did I live.","She asked where lived I.","She asked where I live yesterday.","Reported questions use statement word order."],
 ["A passage states that a library opened late because the librarian was attending training. What is the reason for the delay?","The librarian was attending training.","Books were missing.","The building was closed permanently.","The students arrived late.","The passage directly gives the cause."]
];

const chem:Raw[]=[
 ["Atomic number equals the number of…","protons","neutrons","nucleons","electron shells","Atomic number is proton count."],
 ["Isotopes of an element differ in…","neutron number","proton number","element identity","chemical symbol necessarily","Isotopes share protons but differ in neutrons."],
 ["A covalent bond involves…","shared electron pairs","only transfer of neutrons","nuclei fusing","no electrons","Atoms share electron pairs."],
 ["NaCl is mainly held together by…","ionic attraction","metallic bonding only","gravity","nuclear fusion","Oppositely charged ions attract."],
 ["An aqueous solution at pH 3 is…","acidic","neutral","alkaline","pure water necessarily","pH below 7 is acidic under ordinary conditions."],
 ["Acid + base generally forms…","salt and water","only oxygen","only hydrogen","metal and carbon","Neutralisation yields salt and water."],
 ["Oxidation is loss of…","electrons","protons always","neutrons","mass always","Oxidation is electron loss."],
 ["At a cathode, the process is…","reduction","oxidation only","evaporation","sublimation","Reduction involves gaining electrons."],
 ["Increasing temperature usually increases reaction rate because…","more collisions have sufficient energy","atoms become larger always","mass disappears","all reactions stop","More molecules exceed activation energy."],
 ["A catalyst…","provides a lower activation-energy pathway","changes equilibrium constant at fixed temperature","is always completely consumed","increases reactant mass","Catalysts change rate, not equilibrium position."],
 ["Which is an alkane?","Methane","Ethene","Ethyne","Ethanol","Methane has only single C-H bonds."],
 ["Functional group of alcohols?","−OH","−COOH only","−CHO only","−Cl only","Alcohols contain hydroxyl groups."],
 ["Separating insoluble sand from water: use…","filtration","distillation only","fractional crystallisation only","chromatography always","Filter retains solid."],
 ["To separate liquids with distinct boiling points, use…","distillation","filtration","magnet","decanting always","Distillation uses volatility."],
 ["Which gas turns limewater milky?","Carbon dioxide","Oxygen","Nitrogen","Helium","Calcium carbonate forms."],
 ["Oxygen relights a…","glowing splint","wet paper","cold iron nail","sealed glass","Standard qualitative oxygen test."],
 ["Avogadro constant describes particles per…","mole","gram","litre always","kelvin","A mole contains fixed number of entities."],
 ["A reversible reaction at equilibrium has…","equal forward and reverse rates","no molecular reactions","no products","equal concentrations necessarily","Dynamic equilibrium balances rates."],
 ["Which element is a noble gas?","Argon","Sodium","Oxygen","Chlorine","Argon is group 18."],
 ["Which is a homologous series?","Alkanes","All metals","All salts","All atoms","Alkanes share structural pattern and general formula."],
 ["Which change is physical?","Melting ice","Burning wood","Rusting iron","Neutralising acid","Melting changes state, not composition."],
 ["An exothermic reaction transfers energy…","to surroundings","only from surroundings","nowhere","as matter","Exothermic reactions release energy."],
 ["A buffer resists changes in…","pH","mass always","atomic number","temperature always","A buffer moderates pH changes."],
 ["Which is an electrolyte in water?","Sodium chloride","Sugar only","Cooking oil","Dry sand","Dissolved ions carry current."]
];
function fromStudy(section:string,questions:TutorQuestion[]):MockQuestion[]{return questions.map(q=>({...q,id:section+"-"+q.id,section}));}
function calcMath():MockQuestion[]{
 const out:MockQuestion[]=[];
 for(let i=1;i<=12;i++){
  const x=i+2,a=i+3,b=2*i+1;
  out.push(numeric("mathematics","linear"+i,`Solve ${a}x + ${b} = ${a*x+b}.`,x,[x+1,x-1,x+2],"Subtract the constant, then divide by the coefficient."));
  out.push(numeric("mathematics","percent"+i,`A quantity of ${100+20*i} rises by 25%. Find the new quantity.`,(100+20*i)*1.25,[(100+20*i)*.25,100+20*i,(100+20*i)*1.5],"Multiply the original by 1.25."));
  out.push(numeric("mathematics","area"+i,`A rectangle has length ${i+6} cm and width ${i+1} cm. Find its area.`,(i+6)*(i+1),[2*(2*i+7),2*i+7,(i+6)**2],"Area is length × width."," cm²"));
  out.push(numeric("mathematics","mean"+i,`Find the mean of ${i}, ${i+3}, ${i+6}, ${i+7}.`,i+4,[i+3,i+6,i+16],"Add the four numbers (4i+16), then divide by four."));
  out.push(numeric("mathematics","seq"+i,`Find the 6th term of the arithmetic sequence ${i}, ${i+4}, ${i+8}, …`,i+20,[i+24,i+16,i*6],"a₆ = first term + 5 × common difference."));
  out.push(numeric("mathematics","slope"+i,`Find slope from (0,${i}) to (2,${i+2*(i+1)}).`,i+1,[i,2*(i+1),.5],"Slope = (change in y)/(change in x)."));
  out.push(numeric("mathematics","ratio"+i,`Share ${(i+5)*10} in the ratio ${i}:5. Find the first share.`,i*10,[(i+5)*10,50,i+5],"There are i+5 parts at 10 per part."));
  out.push(numeric("mathematics","prob"+i,`A bag contains ${i} red and ${20-i} blue balls. Probability of selecting red? Express as decimal.`,i/20,[(20-i)/20,i/100,(i+1)/20],"Favourable outcomes divided by total."));
 }
 return out;
}
function calcPhys():MockQuestion[]{
 const out:MockQuestion[]=[];
 for(let i=1;i<=12;i++){
  const m=i+2,a=i+1,v=i+4,r=i+3;
  out.push(numeric("physics","force"+i,`A ${m} kg mass accelerates at ${a} m/s². Net force?`,m*a,[m+a,m/a,a/m],"F=ma."," N"));
  out.push(numeric("physics","speed"+i,`An object travels ${v*5} m in 5 s. Average speed?`,v,[v*5,5/v,v+5],"Average speed = distance/time."," m/s"));
  out.push(numeric("physics","resistance"+i,`A ${r} Ω resistor carries 2 A. Find voltage.`,2*r,[r/2,r+2,r-2],"V=IR."," V"));
  out.push(numeric("physics","momentum"+i,`Find momentum of ${m} kg moving at ${v} m/s.`,m*v,[m+v,v/m,m/v],"p=mv."," kg m/s"));
  out.push(numeric("physics","work"+i,`A force of ${a*5} N moves an object 3 m in its direction. Work?`,a*15,[a*5+3,a*5/3,3],"W=Fd."," J"));
  out.push(numeric("physics","power"+i,`A machine transfers ${i*100} J in 10 s. Find power.`,i*10,[i*1000,i*100,10],"P=E/t."," W"));
  out.push(numeric("physics","wave"+i,`A wave has frequency ${i*8} Hz and wavelength 2 m. Its speed?`,i*16,[i*4,i*8,i*8+2],"v=fλ."," m/s"));
  out.push(numeric("physics","heat"+i,`How much heat raises ${i} kg by 3 K at c=200 J/(kg K)?`,i*600,[i*200,i*203,i*60],"Q=mcΔT."," J"));
 }
 return out;
}
function calcChem():MockQuestion[]{
 const out:MockQuestion[]=[];
 for(let i=1;i<=12;i++){
  out.push(numeric("chemistry","mole"+i,`How many moles in ${i*18} g of water (M=18 g/mol)?`,i,[i*18,i*18*18,i/18],"n=m/M."," mol"));
  out.push(numeric("chemistry","conc"+i,`${i} mol solute is dissolved to a volume of 2 dm³. Concentration?`,i/2,[i*2,i,i+2],"c=n/V."," mol/dm³"));
  out.push(numeric("chemistry","hydrogen"+i,`How many hydrogen atoms in ${i+1} molecules of H₂O?`,2*(i+1),[i+1,3*(i+1),2+i],"Each molecule contains two H atoms."));
  out.push(numeric("chemistry","oxygen"+i,`How many grams of CO₂ in ${i} mol (molar mass 44 g/mol)?`,44*i,[44+i,44/i,i],"Mass = amount × molar mass."," g"));
 }
 return out;
}
function interleave(a:MockQuestion[],b:MockQuestion[]):MockQuestion[]{const out:MockQuestion[]=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])out.push(a[i]);if(b[i])out.push(b[i]);}return out;}
export function subjectBank(subject:MockSubject):MockQuestion[]{
 const academic=subject==="chemistry"?[]:fromStudy(subject,chapterBank("secondary",subject));
 const existing=subject==="mathematics"?fromStudy(subject,examModules("jamb-maths").flatMap(m=>[...m.questions])):subject==="english"?fromStudy(subject,examModules("jamb-english").flatMap(m=>[...m.questions])):[];
 const generated=subject==="mathematics"?calcMath():subject==="physics"?calcPhys():subject==="english"?[...eng,...englishExtension].map((x,i)=>make(subject,"language"+i,x,i)):interleave(chem.map((x,i)=>make(subject,"knowledge"+i,x,i)),calcChem());
 const all=interleave([...academic,...existing],generated);
 return [...new Map(all.map(q=>[q.prompt,q])).values()];
}
export function originalPaper(subject:MockSubject,count:number,form=0):MockQuestion[]{
 const bank=subjectBank(subject);
 if(!bank.length)return [];
 const start=Math.max(0,Math.min(2,Math.floor(form)))*Math.max(1,Math.floor(bank.length/3));
 return [...bank.slice(start),...bank.slice(0,start)].slice(0,count);
}
export function jambPaper(form=0):MockQuestion[]{
 return [...originalPaper("english",60,form),...originalPaper("mathematics",40,form),...originalPaper("physics",40,form),...originalPaper("chemistry",40,form)];
}
export const writtenTasks:Record<MockSubject,{prompt:string;guidance:string}[]> ={
 mathematics:[
 {prompt:"Solve 2x² − 7x + 3 = 0 using factorisation. Show all working.",guidance:"(2x−1)(x−3)=0; x=1/2 or 3. Demonstrate expansion or the factorisation steps."},
 {prompt:"A cylindrical tank has internal radius 0.7 m and height 2 m. Find its capacity in litres, using π=22/7.",guidance:"Volume = πr²h = 3.08 m³ = 3,080 L."},
 {prompt:"The values 3, 5, 5, 7, 10 are recorded. Find mean, median and mode.",guidance:"Mean=30/5=6, median=5, mode=5."},
 {prompt:"A ladder 10 m long leans against a wall. Its foot is 6 m from the wall. Find height and explain which theorem applies.",guidance:"Right triangle, height √(100−36)=8 m using Pythagoras."},
 {prompt:"A sum of ₦40,000 is invested at 10% compound annual interest. Find amount after 3 years and interest.",guidance:"40,000 × 1.1³ = ₦53,240; interest ₦13,240."},
 {prompt:"Solve 3x+2y=16, x−y=2 and verify both equations.",guidance:"x=y+2, 5y+6=16, y=2, x=4. Check: 12+4=16, 4−2=2."}],
 physics:[
 {prompt:"A trolley starts at rest and accelerates uniformly at 2 m/s² for 8 s. Calculate final speed, distance and kinetic energy if mass is 4 kg.",guidance:"v=16 m/s; s=64 m; KE=½×4×256=512 J."},
 {prompt:"Two resistors 4 Ω and 6 Ω are connected in series across 20 V. Calculate total resistance, current and dissipated power.",guidance:"R=10 Ω, I=2 A, P=40 W."},
 {prompt:"Explain how refraction occurs and distinguish frequency, speed and wavelength when light passes between transparent media.",guidance:"Speed and wavelength change, frequency remains constant; direction may change unless normal incidence."},
 {prompt:"A 2 kg water sample has c=4200 J/(kg K). Find heat for a temperature rise from 20°C to 45°C.",guidance:"ΔT=25 K; Q=2×4200×25=210,000 J."},
 {prompt:"Virtual practical: measured lengths 0.20, 0.30, 0.40, 0.50 m correspond to extension forces 2, 3, 4, 5 N. Plot force against extension, estimate slope and identify a limitation.",guidance:"Slope 10 N/m; proportional relation in observed range; mention measurement uncertainty or elastic limit."},
 {prompt:"Virtual practical: a measured voltage across a resistor is 2, 4, 6, 8 V at currents 0.1, 0.2, 0.3, 0.4 A. Find resistance from graph slope and explain how to reduce systematic error.",guidance:"V/I=20 Ω; keep temperature constant and check instrument zero/calibration."}],
 english:[
 {prompt:"Write a formal letter to a local council proposing improvements to a public library. Explain the problem and suggest practical changes.",guidance:"Check clear recipient/purpose, appropriate formal register, justified proposals, paragraphs, closing and grammar. Do not assign an official grade."},
 {prompt:"Write an article arguing for or against a ban on mobile phones during school hours. Include a counterargument.",guidance:"Clear position, relevant reasons, coherent structure, fair counterargument, evidence, polished language."},
 {prompt:"Summarise in 80–100 words: A town introduced a bus service to reduce traffic. Initially few residents used it due to irregular schedules. After publishing reliable timetables and reducing fares, ridership rose. Local shops reported more customers, although congestion remained during peak hours.",guidance:"Include purpose, initial barrier, improvement, rising ridership, benefits and remaining limitations. Do not invent details."},
 {prompt:"Retell an event in which teamwork helped you solve a problem. Show a clear sequence and outcome.",guidance:"Begin with setting, conflict, actions and resolution. Maintain tense and point of view."}],
 chemistry:[
 {prompt:"Balance C₃H₈ + O₂ → CO₂ + H₂O and calculate moles of O₂ needed per mole of propane.",guidance:"C₃H₈+5O₂→3CO₂+4H₂O; 5 mol O₂ per mol propane."},
 {prompt:"Calculate the number of moles in 9.8 g of H₂SO₄ (M=98 g/mol).",guidance:"n=9.8/98=0.10 mol."},
 {prompt:"Explain how temperature and concentration can affect reaction rates using collision theory.",guidance:"Temperature changes particle energy and proportion above activation threshold; concentration increases collision frequency."},
 {prompt:"Virtual practical: 25.0 cm³ of 0.10 mol/dm³ HCl neutralises 20.0 cm³ of NaOH. Calculate NaOH concentration; discuss one measurement uncertainty.",guidance:"Moles acid=0.0025; 1:1 reaction; c=0.0025/0.020=0.125 mol/dm³. Discuss burette reading, endpoint or pipette."},
 {prompt:"Describe how filtration and evaporation could separate a mixture of insoluble sand and dissolved salt in water, with safety precautions.",guidance:"Filter sand; recover salt from filtrate by controlled evaporation with suitable supervised lab safety."}]
};
