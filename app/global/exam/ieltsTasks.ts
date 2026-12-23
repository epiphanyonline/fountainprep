import type {WrittenTask} from "./extendedSubjects";
export type IeltsVariant="academic"|"general";
const essays:WrittenTask[]=[
 {prompt:"Task 2 (at least 250 words): Some people believe online learning should replace most classroom learning; others argue that face-to-face teaching remains essential. Discuss both views and give your own opinion.",guidance:"Address both views and your position throughout. Develop each idea with reasons/examples; organise paragraphs. Check cohesion, grammar and vocabulary."},
 {prompt:"Task 2 (at least 250 words): In many places young adults move away from their home towns to find employment. What problems can this cause for individuals and communities, and what measures could address them?",guidance:"Explain specific consequences (support networks, local labour, housing), then matched practical responses. Avoid unsupported generalisations. Develop and connect ideas."},
 {prompt:"Task 2 (at least 250 words): Cities should invest more in safe walking and cycling routes rather than expanding roads for private cars. To what extent do you agree or disagree?",guidance:"Clearly state extent of agreement. Compare access, congestion, disability and other needs; develop supported arguments and consider a counterpoint."},
 {prompt:"Task 2 (at least 250 words): Some employers value practical experience more than formal educational qualifications. Discuss the advantages of each and give your opinion.",guidance:"Discuss both experience and qualifications; acknowledge role differences; support position with examples and a coherent conclusion."},
 {prompt:"Task 2 (at least 250 words): More households use online services for everyday transactions. Do the advantages of this development outweigh the disadvantages?",guidance:"Consider convenience/access, digital exclusion, fraud/privacy and support; explicitly weigh the advantages and disadvantages."},
 {prompt:"Task 2 (at least 250 words): Many people spend less time with neighbours than in the past. What are the reasons, and what could communities do to encourage interaction?",guidance:"Identify reasons and matched feasible solutions. Use specific examples, organise separate cause/solution paragraphs and conclude consistently."},
];
const academic:WrittenTask[]=[
 {prompt:"Task 1 (at least 150 words): The table shows travel modes in an imaginary town. In 2010: car 55%, bus 20%, bicycle 10%, walking 15%. In 2025: car 40%, bus 25%, bicycle 18%, walking 17%. Summarise the main changes and make relevant comparisons.",guidance:"Overview: car fell while others rose. Car remained largest, bicycle gained 8 percentage points, bus 5, walking 2. Describe rather than speculate about causes."},
 {prompt:"Task 1 (at least 150 words): A fictional college recorded evening course enrolments: 2022 (languages 120, computing 160, arts 80); 2023 (140, 190, 90); 2024 (165, 220, 100); 2025 (180, 250, 95). Summarise trends and compare subjects.",guidance:"Computing largest throughout and greatest rise (+90); languages +60; arts lowest with slight fall in 2025 after rising. Use accurate quantities and an overview."},
 {prompt:"Task 1 (at least 150 words): The process below describes a community composting system: households separate food scraps; collection trucks take scraps to a facility; unsuitable items are removed; material is shredded and mixed with dry leaves; the mixture is aerated in heaps for six weeks; the finished compost is screened, tested and distributed. Describe the stages.",guidance:"Summarise the beginning, transformation and final distribution; group stages logically, use appropriate passive forms and sequence markers; do not invent steps."},
 {prompt:"Task 1 (at least 150 words): A fictional library's floor plan in 2015 featured a reading room in the north, reception west of the entrance, book stacks in the east and a staff room in the south. In 2025, a study room replaced half the north reading area; reception moved to the entrance; a computer suite replaced half the east stacks; staff room remained. Summarise changes.",guidance:"Overview: greater emphasis on study and digital facilities, staff area unchanged. Compare north/east changes and reception relocation; use accurate location terms."},
 {prompt:"Task 1 (at least 150 words): A fictional household spent its monthly budget in 2015 as follows: housing 35%, food 25%, travel 15%, utilities 10%, savings 15%. In 2025: housing 42%, food 20%, travel 12%, utilities 11%, savings 15%. Summarise the patterns.",guidance:"Housing largest and rose 7 percentage points, food/travel declined, utilities slightly rose, savings unchanged. Use proportion comparisons, not money amounts."},
 {prompt:"Task 1 (at least 150 words): A fictional community centre compared 2021 versus 2025 attendance: fitness 90→140, reading 110→100, music 65→115, craft 75→80 weekly visitors. Summarise and compare.",guidance:"Fitness became largest, music also gained 50, reading fell 10, craft modest rise 5. Compare rank changes and quantities accurately."}
];
const general:WrittenTask[]=[
 {prompt:"Task 1 (at least 150 words): You recently booked a community course but cannot complete it because your circumstances changed. Write to the organiser. Explain the situation, request alternative arrangements and thank them.",guidance:"Cover all three points, polite semi-formal register, purpose at beginning, clear requested action and sign-off."},
 {prompt:"Task 1 (at least 150 words): You borrowed an item from a friend and accidentally damaged it. Write to your friend. Explain what happened, apologise and propose a way to resolve it.",guidance:"Friendly, sincere language; describe circumstances briefly, apologise clearly, propose practical resolution."},
 {prompt:"Task 1 (at least 150 words): Your local library is considering extending its opening hours. Write to the library manager. Explain when you would use it, why it matters and suggest one improvement.",guidance:"Appropriate formal or semi-formal register; make purpose and suggestion explicit; cover all three points."},
 {prompt:"Task 1 (at least 150 words): You are planning a trip with a friend who lives abroad. Write to them. Suggest dates, explain what you would like to do and ask about their availability.",guidance:"Informal address, clear dates and activities, specific question, natural sign-off."},
 {prompt:"Task 1 (at least 150 words): A delivery arrived later than promised and one item was missing. Write to the company. Describe your order, explain the problem and request a suitable resolution.",guidance:"Use fictional order details; formal polite tone; factual chronology, requested remedy and response expectation."},
 {prompt:"Task 1 (at least 150 words): Your colleague is leaving your workplace. Write a letter thanking them. Describe something you appreciated, share a memorable experience and wish them well.",guidance:"Friendly professional tone, specific appreciation and example, appropriate closing."}
];
const speakingSets:WrittenTask[][]=[
 [
 {prompt:"Part 1 (4–5 minutes): Do you work or study? What is your usual morning routine? What do you do to relax? Do you prefer staying at home or going out?",guidance:"Develop concise natural answers with reasons; avoid memorised speeches."},
 {prompt:"Part 2 (one minute preparation, then speak for 1–2 minutes): Describe a useful skill you learned. Say what it was, how you learned it, who helped and why it matters.",guidance:"Organise a coherent extended turn. Include relevant detail, use transitions and time expressions."},
 {prompt:"Part 3 (4–5 minutes): How should schools teach practical skills? Has technology changed learning for adults? What are the advantages and limits of self-directed education?",guidance:"Develop opinions with reasons, examples and qualifications. Text feedback cannot assess delivery or pronunciation."}
 ],
 [
 {prompt:"Part 1 (4–5 minutes): How often do you travel locally? Which transport do you prefer? Has your area changed? What do you like about public spaces?",guidance:"Answer each question naturally with specific reasons."},
 {prompt:"Part 2: Describe a memorable journey. Say where you went, how you travelled, who was with you (use fictional details), and why it was memorable.",guidance:"Plan a clear sequence and describe events with appropriate past tense and detail."},
 {prompt:"Part 3: What makes a transport system accessible? Should public transport be subsidised? How could cities balance cars and other travel modes?",guidance:"Give balanced reasoning; use examples rather than unsupported claims. This is a rehearsal, not certified speaking assessment."}
 ],
 [
 {prompt:"Part 1: Do you enjoy reading? What types of stories interest you? How often do you use a library or online resources? Do you prefer digital or printed materials?",guidance:"Explain preferences with relevant examples."},
 {prompt:"Part 2: Describe a book, article or story that changed the way you thought. Say what it was about, why it interested you, what you learned and how you reacted.",guidance:"Summarise briefly and explain personal significance; maintain coherence."},
 {prompt:"Part 3: Why is access to information important? How can people evaluate online information? What role should schools play in reading habits?",guidance:"Develop arguments with examples, distinguish opinions from facts, respond to abstract prompts."}
 ],
 [
 {prompt:"Part 1: Do you enjoy learning languages? When do you use different languages? How do you remember new words? What makes learning enjoyable?",guidance:"Use specific personal or fictional examples and varied expressions."},
 {prompt:"Part 2: Describe a cultural celebration you remember. Explain when and where it happened, what people did, what you learned and why it mattered.",guidance:"Organise description, include sensory details and meaning; avoid sharing identifying details."},
 {prompt:"Part 3: Why do communities preserve traditions? How does migration affect language use? How can younger people maintain heritage while participating in global life?",guidance:"Compare perspectives, explain causes and effects, use appropriate hedging."}
 ],
 [
 {prompt:"Part 1: Do you use technology for study or work? Which tools are useful? How do you decide when to take a break? Do you prefer learning alone or with others?",guidance:"Answer naturally with reasons and brief examples."},
 {prompt:"Part 2: Describe a problem you solved using technology. Explain the problem, the steps you took, the outcome and what you would do differently.",guidance:"Present a timeline and outcome; explain learning, not only tool features."},
 {prompt:"Part 3: How does technology affect employment? What skills are important in changing workplaces? What risks come with reliance on digital tools?",guidance:"Use reasoned, balanced examples and avoid simplistic claims."}
 ],
 [
 {prompt:"Part 1: What kind of food do you enjoy? Do you cook? How do people in your area shop for food? What makes a meal special?",guidance:"Give natural answers with supporting detail."},
 {prompt:"Part 2: Describe an enjoyable meal. Say what it included, where it took place, what made it enjoyable and whether you would repeat the experience.",guidance:"Use descriptive language, coherent sequence and clear explanation."},
 {prompt:"Part 3: How have eating habits changed? What influences food choices? How could communities make nutritious food more accessible?",guidance:"Discuss social and economic factors, provide specific examples and appropriate nuance."}
 ]
];
export const IELTS_FORMS=6;
export function ieltsWritingTasks(variant:IeltsVariant,form=0):WrittenTask[]{const i=Math.max(0,Math.min(IELTS_FORMS-1,Math.floor(form)));return [(variant==="academic"?academic:general)[i],essays[i]];}
export function ieltsSpeakingTasks(form=0):WrittenTask[]{return speakingSets[Math.max(0,Math.min(IELTS_FORMS-1,Math.floor(form)))];}
