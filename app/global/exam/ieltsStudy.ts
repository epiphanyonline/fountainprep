import type {StudyModule} from "@/features/ai-tutor/coursePractice";
import type {IeltsSkill} from "./catalogue";
const strategies:Record<IeltsSkill,readonly (readonly [string,string,string])[]>={
 reading:[
 ["Skimming and scanning","Read the title and opening lines to identify the main idea, then locate names, dates and distinctive words. Read the surrounding sentences carefully before answering.","A passage describes five methods of transport; a question about the 2019 survey points to the paragraph with the date, then the sentence explaining the result."],
 ["True, False and Not Given","True agrees with the text; False contradicts it; Not Given means the text does not establish the claim. Do not use outside knowledge.","Text: The centre opens on Sundays. Claim: It never opens on Sundays → False. Claim: Sunday is its busiest day → Not Given."],
 ["Matching headings and information","Summarise each paragraph in your own words, then compare possible headings for its main purpose, not an isolated keyword.","A paragraph describes problems with an early design and the solution adopted. 'Overcoming design difficulties' is a better heading than 'The history of design'."],
 ["Completion and word limits","Predict the required word type, locate the evidence, and copy the relevant word or number accurately within the stated limit. Check spelling and grammar.","Text: The workshop lasts three hours. 'The workshop lasts ___ hours' → three (one word)."],
 ["Multiple choice and paraphrase","Read the stem, find its evidence, and eliminate alternatives contradicted by or absent from the text. Watch for qualifiers and changes in meaning.","Text: A trial reduced waiting times for some visitors. 'All visitors experienced shorter waits' overstates the finding."]
 ],
 listening:[
 ["Predict the answer","Read the questions before listening. Identify whether each gap needs a name, number, date, location or other detail.","'Fee: £___' suggests a number. Listen for the final confirmed fee rather than an earlier estimate."],
 ["Follow corrections","Speakers may change or correct information. Listen for 'actually', 'instead' and 'sorry, I meant'.","'Meet at nine—sorry, make that ten.' The final time is ten."],
 ["Listen for signposts","Transitions such as firstly, however and in conclusion help you follow longer explanations.","'The first reason is cost; another concern is access' signals two distinct points."],
 ["Spellings and numbers","Practise distinguishing similar numbers and listening for letters, units and times. Check word limits.","'Fifteen' and 'fifty' have different stress. Listen for context and repeated clarification."],
 ["Review missed evidence","After an attempt, compare the transcript with your answer. Identify whether the issue was listening, spelling or question interpretation.","If you heard the correct date but wrote the wrong month, practise identifying month names from connected speech."]
 ],
 writing:[
 ["Task 1: overview or purpose","Academic: describe key trends or stages and include an overview, without invented explanations. General Training: state the purpose of your letter and cover all the bullet points.","Academic: car usage fell while cycling rose. General: 'I am writing to ask whether I can transfer to the next course.'"],
 ["Task 2: interpret the question","Identify whether you must discuss views, give an opinion, weigh advantages, or propose solutions. Address every part.","'Discuss both views and give your opinion' requires both arguments and a clear personal position."],
 ["Paragraph development","Use a clear topic sentence, explanation, example and link to the task. Prefer fully developed ideas to a list of unsupported claims.","Claim: flexible work reduces travel. Explanation: fewer commutes save time. Example: a hybrid employee might travel only twice weekly."],
 ["Coherence and register","Group related ideas, connect them naturally and select language appropriate to the task and audience.","A letter to a friend may use contractions; a complaint to a company should remain clear and politely professional."],
 ["Editing and timing","Allow time to plan, write and review. Check minimum lengths, sentence clarity, agreement, punctuation and whether the response addresses the question.","Reserve a few minutes to check task coverage and recurring grammar errors rather than rewriting a whole paragraph."]
 ],
 speaking:[
 ["Part 1: natural answers","Give a direct answer with a reason or brief example, instead of memorised speeches or one-word answers.","'I prefer buses because they are inexpensive and let me read on the way to work.'"],
 ["Part 2: extended turn","Use the preparation minute to note the main points, sequence them, then speak continuously for up to two minutes.","For a useful skill: what it was, how you learned, a challenge, and why the skill matters."],
 ["Part 3: developed opinions","Answer abstract questions with a position, reasons, examples and, where useful, another perspective.","'Public transport can reduce congestion, although routes must be frequent enough to serve people reliably.'"],
 ["Fluency and intelligibility","Practise speaking aloud, record yourself locally if available, and listen for long pauses and unclear phrasing. Do not confuse accent with intelligibility.","Repeat a short explanation, varying wording while keeping its meaning. Text feedback alone cannot judge spoken delivery."],
 ["Self-review","After rehearsal, identify repeated words, unclear ideas and grammar patterns. Rephrase naturally without trying to memorise model answers.","Replace a vague 'It is good' with a concrete explanation of why it helps."]
 ]
};
export function ieltsStudy(skill:IeltsSkill):StudyModule[]{return strategies[skill].map(([title,method,example],i)=>({id:skill+"-strategy-"+i,title,method,example,questions:[]}));}
