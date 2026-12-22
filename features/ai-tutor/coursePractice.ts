import { TUTOR_TRACKS, type TutorQuestion, type TutorTrackId } from "./pilotEngine";

export type StudyModule = {
  id: string;
  title: string;
  method: string;
  example: string;
  questions: readonly TutorQuestion[];
};

type Question = readonly [prompt: string, options: readonly string[], correct: number, explanation: string];
type Module = readonly [id: string, title: string, method: string, example: string, ...questions: Question[]];

function createModule([id, title, method, example, ...items]: Module): StudyModule {
  return { id, title, method, example, questions: items.map(([prompt, options, correct, explanation], index) => ({
    id: id + "-" + (index + 1), prompt,
    options: options.map((text, choice) => ({ id: String(choice), text })),
    correctId: String(correct), explanation,
  })) };
}

const exams: Record<TutorTrackId, Module[]> = {
  "jamb-maths": [
    ["ratio", "Ratios, rates and proportions", "For a ratio a:b, add the parts when sharing a total. For a rate, divide by the quantity you want one unit of. Keep units consistent.",
      "A 2:3 split of ₦5,000 has five parts, each worth ₦1,000. The smaller share is ₦2,000.",
      ["Divide 72 in the ratio 5:3. What is the larger share?", ["27", "40", "45", "48"], 2, "There are eight parts. Each is 9, and five parts are 45."],
      ["A pump fills 24 litres in 6 minutes at a steady rate. How long for 50 litres?", ["8 min", "12.5 min", "15 min", "25 min"], 1, "The rate is 4 L/min, so the time is 50 ÷ 4 = 12.5 minutes."],
      ["On a map, 1 cm represents 4 km. What does 3.5 cm represent?", ["7 km", "8 km", "12 km", "14 km"], 3, "Multiply 3.5 by 4 to get 14 km."]],
    ["algebra", "Equations and factorisation", "Preserve equality by applying the same operation to both sides. Set each factor equal to zero when their product is zero.",
      "3x + 8 = 20 gives 3x = 12, then x = 4. Substituting 4 back into the original equation checks the result.",
      ["Solve 5x − 7 = 18.", ["5", "3", "11", "25"], 0, "Add 7 to both sides to get 5x = 25, then divide by 5."],
      ["Which is a factorisation of x² − x − 12?", ["(x − 6)(x + 2)", "(x − 4)(x + 3)", "(x + 4)(x − 3)", "(x − 4)(x − 3)"], 1, "−4 and 3 multiply to −12 and add to −1."],
      ["If x + y = 11 and x − y = 3, what is x?", ["3", "4", "7", "8"], 2, "Adding the equations eliminates y and gives 2x = 14."]],
    ["geometry", "Angles, area and right triangles", "Draw and label the diagram. Distinguish perimeter (length) from area (square units). In a right triangle the hypotenuse is opposite the right angle.",
      "A right triangle with legs 6 cm and 8 cm has hypotenuse √(36 + 64) = 10 cm and area ½ × 6 × 8 = 24 cm².",
      ["At a point on a straight line, adjacent angles are 68° and x. Find x.", ["22°", "68°", "112°", "292°"], 2, "Adjacent angles on a straight line total 180°. Subtract 68°."],
      ["A trapezium has parallel sides 5 cm and 9 cm and perpendicular height 4 cm. Find its area.", ["18 cm²", "26 cm²", "28 cm²", "56 cm²"], 2, "Multiply the mean of the parallel sides, 7 cm, by the height, 4 cm."],
      ["A ladder 13 m long touches a wall 12 m above level ground. How far is its foot from the wall?", ["1 m", "5 m", "12 m", "25 m"], 1, "The ladder is the hypotenuse. The distance is √(169 − 144) = 5 m."]],
    ["data", "Averages and probability", "Sort values before finding a median. For equally likely outcomes, divide favourable outcomes by the total. Recount after a draw without replacement.",
      "For 2, 2, 5 and 7 the mean is 4, the median is 3.5 and the mode is 2. They answer different questions about the data.",
      ["Find the mean of 4, 6, 8 and 14.", ["7", "8", "9", "32"], 1, "The sum is 32. Divide by four to get 8."],
      ["Find the median of 3, 11, 5, 9 and 2.", ["3", "5", "6", "9"], 1, "Sort to 2, 3, 5, 9, 11. The middle value is 5."],
      ["A bag has 3 red and 2 blue balls. A red ball is removed. What is the chance the next draw is red?", ["1/5", "2/5", "1/2", "3/5"], 2, "Two red balls remain out of four total, so the probability is 1/2."]],
  ],
  "jamb-english": [
    ["concord", "Subject–verb agreement", "Find the subject that controls the verb. A noun inside a phrase such as 'of books' usually does not control it.",
      "The box of pencils is on the desk. 'Box' is singular, so the verb is 'is'.",
      ["The list of names ___ on the noticeboard.", ["are", "is", "were", "have"], 1, "The subject is 'the list', which is singular."],
      ["Each of the players ___ a numbered shirt.", ["has", "have", "having", "are having"], 0, "'Each' treats the players individually and takes a singular verb."],
      ["The teachers, together with the principal, ___ the results every term.", ["reviews", "has reviewed", "review", "is reviewing"], 2, "The plural subject 'the teachers' controls the verb."]],
    ["vocabulary", "Vocabulary in context", "Use the words around the target term. Decide whether the sentence gives an example, contrast or explanation, then substitute your answer.",
      "In 'Unlike the outspoken chair, Amaka was reserved', the contrast suggests 'reserved' means quiet or restrained.",
      ["The committee deferred the vote until Friday. What does deferred mean?", ["Cancelled permanently", "Postponed", "Approved", "Announced"], 1, "'Until Friday' indicates the vote was moved to a later time."],
      ["The instructions were ambiguous, so two teams followed different procedures. What does ambiguous mean?", ["Dangerous", "Very brief", "Open to more than one interpretation", "Unnecessary"], 2, "Different procedures suggest the instructions allowed different readings."],
      ["Although the first plan was expensive, the alternative was economical. Which is closest to economical?", ["Cost-effective", "Complex", "Unreliable", "Urgent"], 0, "The contrast with expensive points to a plan that costs less or uses resources well."]],
    ["comprehension", "Comprehension and inference", "Answer from the passage. A sound inference uses evidence from the wording, while a detail answer can be pointed to directly.",
      "If a shop says it closed early because its power went out, the stated reason is the outage. The notice does not establish that a storm caused it.",
      ["Passage: Leila took a second route after hearing that the main bridge was closed. Why did she change route?", ["She was avoiding traffic lights", "The main bridge was closed", "She had missed the bus", "The second route was shorter"], 1, "The passage directly links her decision to news of the closure."],
      ["Passage: The hall was almost empty at six. After the evening bus arrived, every seat was taken. What can be inferred?", ["Attendance rose after the bus arrived", "The driver bought every ticket", "The hall opened at six", "The bus was the only way there"], 0, "The change from nearly empty to every seat taken supports a rise in attendance."],
      ["Passage: The town trials reduced waiting times, but some patients still travelled far. Which is the best summary?", ["The trials solved every access problem", "The trials had no effect", "Patients refused the service", "Waiting improved, but travel remained a problem for some"], 3, "The summary needs both the improvement and the remaining difficulty."]],
    ["connections", "Connectives and sentence logic", "Identify the relationship before choosing a connective. 'However' signals contrast, 'therefore' signals a result and 'for example' introduces an instance.",
      "The report was late. Therefore, the committee postponed its discussion. The second sentence gives a consequence.",
      ["The pump was repaired. ___, water still did not reach the top floor.", ["Therefore", "However", "For example", "Similarly"], 1, "The result contrasts with what we would expect after a repair."],
      ["The road flooded overnight. ___, the school bus took a different route.", ["Nevertheless", "For example", "Instead of", "Consequently"], 3, "The change of route was a consequence of the flood."],
      ["Some crops tolerate dry conditions. ___, millet can grow with relatively little rainfall.", ["However", "Therefore", "For example", "Meanwhile"], 2, "Millet is used as an example of the preceding claim."]],
  ],
  "ielts-reading": [
    ["scanning", "Scanning for names, dates and figures", "Underline the item you need, scan for its likely form and read the surrounding sentence. Check that the figure belongs to the right group or event.",
      "If a notice says registration starts on 4 May and classes start on 14 May, a question about the class start requires 14 May.",
      ["Notice: The museum opens at 10 am on Saturdays and noon on Sundays. The café opens at 11 am both days. When does the museum open on Sunday?", ["10 am", "11 am", "Noon", "1 pm"], 2, "The question is about the museum, which opens at noon on Sundays."],
      ["Report: Applications began in May; interviews took place in June; results were posted in July. When were interviews held?", ["May", "June", "July", "August"], 1, "June is paired with interviews."],
      ["Survey: Of 120 visitors, 45 arrived by train and 30 by bus. How many arrived by bus?", ["30", "45", "75", "120"], 0, "The figure next to 'by bus' is 30."]],
    ["headings", "Matching paragraph headings", "A heading should cover the main point of the paragraph. Identify what most sentences are doing, then reject titles based on just one example.",
      "A paragraph may mention two specific street trees yet mainly explain how trees reduce summer heat. A heading about cooling is a better fit than one about tree varieties.",
      ["Paragraph: Seeds are sorted by size before weighing. Damaged seeds are removed. Each batch is then labelled and sealed. Best heading?", ["How to water crops", "The cost of seeds", "Where to buy seed", "Preparing seeds for storage"], 3, "Sorting, removing damage and sealing are all steps in storage preparation."],
      ["Paragraph: Early buses were unreliable in the rain. Improved tyres and covered stops helped make the service dependable in winter. Best heading?", ["Making a service more reliable", "Choosing a bus colour", "Why winter tickets cost more", "The first electric bus"], 0, "The paragraph describes the difficulty and improvements that increased reliability."],
      ["Paragraph: Visitor numbers grew in spring and summer but fell sharply in autumn. The annual total was almost the same as last year. Best heading?", ["A new autumn attraction", "Seasonal variation in visits", "A doubling of annual visitors", "How to book a ticket"], 1, "Changes from season to season are the focus."]],
    ["word-limit", "Summary completion and word limits", "Read the word limit, predict the grammar of the gap, and copy the relevant words from the passage. Check spelling and whether the phrase fits.",
      "Passage: 'Pairs worked under a covered shelter.' Gap: 'They worked under a ___.' With NO MORE THAN TWO WORDS, 'covered shelter' fits.",
      ["Passage: The researchers placed the samples in sealed containers. Gap: The samples were stored in ___. NO MORE THAN TWO WORDS.", ["the sealed containers", "samples in containers", "sealed containers", "were sealed"], 2, "The words come from the passage, fit the sentence and stay within two words."],
      ["Passage: The guide recommended keeping a diary to track progress. Gap: The guide suggested a ___. ONE WORD ONLY.", ["progress", "track", "keeping a diary", "diary"], 3, "'Diary' matches the meaning and fits after 'a'."],
      ["Passage: Coloured markers identify the northern trail. Gap: The northern trail is marked with ___. NO MORE THAN TWO WORDS.", ["coloured markers", "trail markers", "the northern trail", "identify"], 0, "The text uses 'coloured markers', and the phrase fits after 'with'."]],
    ["viewpoint", "Recognising claims and viewpoints", "Notice who holds the view. A quoted speaker's opinion is different from a claim made by the writer. Look for qualifiers such as 'may' and 'some'.",
      "If a report says 'A supplier believes the method may save time', that is a tentative opinion attributed to the supplier.",
      ["Passage: The author says the evidence is limited. One participant claims the scheme saved everyone money. Which statement is the author's view?", ["Everyone saved money", "The evidence is limited", "The scheme should close", "The participant is mistaken"], 1, "The author explicitly describes the evidence as limited."],
      ["Passage: Some gardeners reported fewer pests after trying the method. What does the passage establish?", ["All gardens had fewer pests", "The method eliminates pests", "Some gardeners said they saw fewer pests", "The author measured every garden"], 2, "'Some' and 'reported' limit what can be claimed."],
      ["Passage: A council member argues the bridge is too expensive; the writer gives no cost information. Is the claim 'the writer agrees' established?", ["Yes", "No, the writer explicitly disagrees", "Not given", "Yes, because costs are mentioned"], 2, "The council member states an opinion. The writer's agreement is not given."]],
  ],
};

export function examModules(track: TutorTrackId): StudyModule[] {
  const original = TUTOR_TRACKS[track];
  return [{
    id: track, title: original.title, method: original.concept, example: original.guidedExample,
    questions: [original.diagnostic, original.practice, original.retry],
  }, ...exams[track].map(createModule)];
}

const homework: Record<string, Module> = {
  mathematics: ["hw-maths", "Set up and check a solution", "Identify the unknown, write equations from the facts, and substitute your answer back into the original problem.",
    "A number doubled and increased by 3 is 15. Write 2x + 3 = 15. Subtract 3, divide by 2, then check 2 × 6 + 3 = 15.",
    ["A taxi charges ₦500 plus ₦200 per kilometre. Which expression represents the cost for k kilometres?", ["700k", "500k + 200", "500 + 200k", "500 − 200k"], 2, "The fixed fee is added once. Only the distance charge is multiplied by k."],
    ["You solved x/4 + 2 = 5 and got x = 12. Which check uses the original equation?", ["12 ÷ 4 + 2 = 5", "12 + 4 + 2 = 5", "12 ÷ 4 = 5", "12 × 4 + 2 = 5"], 0, "Replace x with 12 and confirm that the two sides agree."]],
  english: ["hw-english", "Build a paragraph from evidence", "Make one clear point, select a relevant detail, and explain how the detail supports the point.",
    "Point: The narrator is nervous. Evidence: She checks the clock four times. Explanation: Repeated checking suggests anxiety about what comes next.",
    ["Which sentence explains the evidence 'He lowered his voice as he spoke'?", ["He lowered his voice", "This suggests he wanted to avoid being overheard", "It happened on Wednesday", "The paragraph has dialogue"], 1, "The explanation interprets the detail rather than restating it."],
    ["Which is a specific detail for a paragraph about heavy rain?", ["The weather was bad", "People went out", "The street filled with water up to the kerb", "It was an interesting day"], 2, "The water level is a concrete detail that supports the point."]],
  physics: ["hw-physics", "Choose a physics equation and check units", "List known quantities with SI units, choose the governing equation, rearrange it and check the result is reasonable.", "A car travels 200 m in 40 s. Average speed = 200/40 = 5 m/s.", ["A 2 kg object accelerates at 3 m/s². What net force is required?", ["1.5 N", "5 N", "6 N", "9 N"], 2, "F = ma = 2 × 3 = 6 N."], ["Which unit measures energy?", ["Newton", "Joule", "Watt", "Ampere"], 1, "Energy is measured in joules."]],
  science: ["hw-science", "Plan a fair test", "Change one independent variable, measure one outcome, and keep other relevant conditions steady. Repeat trials when practical.",
    "To compare how light affects growth, vary the light and measure height. Keep plant type, water, soil and trial length consistent.",
    ["To test whether water temperature changes dissolving time, what should you deliberately vary?", ["The amount of sugar", "Water temperature", "The size of the glass and amount of water", "The timing method"], 1, "Temperature is the proposed cause, so it is the independent variable."],
    ["In that test, what is the outcome to measure?", ["Dissolving time", "Room name", "The temperature label on the kettle", "Number of experimenters"], 0, "Dissolving time is the dependent variable." ]],
};

export function homeworkModule(subject: string): StudyModule | undefined {
  return Object.hasOwn(homework, subject) ? createModule(homework[subject]) : undefined;
}
