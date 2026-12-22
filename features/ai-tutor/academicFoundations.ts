import type { StudyModule } from "./coursePractice";

export const STUDY_STAGES = ["primary", "secondary", "university"] as const;
export const STUDY_SUBJECTS = ["mathematics", "english", "science"] as const;
export type StudyStage = typeof STUDY_STAGES[number];
export type StudySubject = typeof STUDY_SUBJECTS[number];
type Topic = readonly [title: string, method: string, example: string, prompt: string, choices: readonly string[], answer: number, explanation: string];
const topics: Record<StudyStage, Record<StudySubject, Topic>> = {
  primary: {
    mathematics: ["Equal groups and multiplication", "Count objects in equal groups. Multiply the size of a group by the number of groups.", "Four plates with three apples on each have 4 × 3 = 12 apples.", "There are five bags with four pencils in each. How many pencils are there?", ["9", "16", "20", "25"], 2, "Five equal groups of four make 5 × 4 = 20."],
    english: ["Finding the main idea", "Read all the sentences. Ask what most of them are about, then choose a sentence that describes the whole passage.", "Mia watered her seeds every day. She put them in sunlight. Soon green shoots appeared. The passage is mainly about growing plants.", "Sam packed a raincoat and boots. He carried an umbrella. What is the main idea?", ["Sam is preparing for rain", "Sam is baking", "Sam is choosing a pet", "Sam is reading"], 0, "All three items are useful in wet weather."],
    science: ["States of matter", "Solids keep their shape. Liquids flow into the shape of a container. Gases spread through available space.", "Ice is solid water; liquid water flows; water vapour is a gas.", "Which state of matter takes the shape of a cup while keeping its own approximate volume?", ["Solid", "Liquid", "Gas", "All three equally"], 1, "A liquid flows and takes the shape of its container without filling all available space."],
  },
  secondary: {
    mathematics: ["Linear equations", "Apply the same operation to both sides of an equation. Undo additions first, then multiplication or division, and substitute the result to check it.", "2x + 7 = 19 gives 2x = 12 and x = 6.", "Solve 3x − 4 = 17.", ["4", "5", "7", "21"], 2, "Add four to both sides to get 3x = 21, then divide by three."],
    english: ["Evidence and inference", "Separate what a text directly says from a reasonable conclusion. Support an inference with a specific detail, rather than a guess.", "If a character repeatedly checks a clock before a meeting, the reader may infer that they are anxious about time.", "Which inference is best supported by 'the runner slowed, wiped her forehead and reached for water'?", ["She is bored with running", "She is likely hot or thirsty", "She won a medal", "She forgot her shoes"], 1, "Slowing, wiping her forehead and reaching for water support the inference of heat or thirst."],
    science: ["Designing a fair experiment", "Change one independent variable, measure a dependent variable and hold relevant control variables constant. Repeat trials to reduce random variation.", "To investigate how temperature affects dissolving time, vary temperature, measure time and keep the solute mass and stirring method constant.", "In this experiment, what is the dependent variable?", ["Water temperature", "Mass of solute", "Dissolving time", "Type of glass"], 2, "Dissolving time is the measured outcome."],
  },
  university: {
    mathematics: ["Interpreting conditional probability", "P(A given B) is the proportion of B outcomes that also satisfy A. The denominator is the conditioning group, not the full population.", "Of 50 learners who studied, 40 passed. The observed probability of passing given studying is 40/50 = 0.8.", "In a dataset, 30 of 120 participants use a service. Of those 30, 18 renew. What is P(renewal given use)?", ["15%", "25%", "60%", "150%"], 2, "Condition on service users: 18 divided by 30 is 0.6."],
    english: ["Assessing an academic argument", "Identify the claim, the evidence, the reasoning linking them and plausible limitations. Evidence quality matters more than confident wording.", "A survey of ten volunteers may suggest a pattern, but self-selection and small sample size limit generalisation.", "An article claims a study technique works for all students using interviews with ten volunteers. What is the most relevant limitation?", ["The title is short", "The sample may be small and self-selected", "The writer uses paragraphs", "The claim is necessarily false"], 1, "The sampling design limits the extent to which results can be generalised."],
    science: ["Correlation, causation and confounding", "An association can arise due to chance, causal relationships or a third variable. Compare appropriate controls and study designs before drawing causal conclusions.", "Ice cream sales and sunburn cases rise together because warmer weather influences both.", "A study finds coffee drinkers sleep less. Which next step best evaluates a causal claim?", ["Declare coffee the sole cause", "Ignore sleep measurements", "Consider confounders and compare controlled conditions", "Use the largest font in the report"], 2, "Confounding and appropriate comparison conditions must be addressed before attributing causality."],
  },
};
export function academicModule(stage: StudyStage, subject: StudySubject): StudyModule {
  const [title, method, example, prompt, choices, answer, explanation] = topics[stage][subject];
  const id = `academic-${stage}-${subject}`;
  return { id, title, method, example, questions: [{ id: `${id}-1`, prompt, options: choices.map((text, i) => ({ id: String(i), text })), correctId: String(answer), explanation }] };
}
