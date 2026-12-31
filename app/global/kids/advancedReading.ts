import type {Activity,Lesson} from "./lessons";

// Original decodable practice: short vowels, consonants, blends and the
// digraphs already introduced on days 1–24. "a" and "has" have been modelled.
const read=(text:string,storyTitle?:string,storyArt?:Activity["storyArt"],parts?:string[]):Activity=>({
 prompt:"Read aloud.",visual:text,choices:["I’ve read it","Help me read"],answer:0,
 hint:"Start at the left. Blend unfamiliar sounds, then read the word and sentence again.",
 guide:"Let the child attempt the entire text before modelling it. Encourage blending, not guessing from a picture.",
 oral:true,independent:true,readingText:true,model:text,storyTitle,storyArt,modelParts:parts,
});
const word=(text:string):Activity=>({
 prompt:"Read this word aloud without help.",visual:text,choices:["I’ve read it","Help me read"],answer:0,
 hint:"Read each sound and join them. Try again.",guide:"Separate the word into its sounds or syllables, then blend the whole word.",
 oral:true,independent:true,model:text,
});
const question=(text:string,prompt:string,choices:string[],answer:number,recorded=false):Activity=>({
 prompt,visual:text,choices,answer,readingText:true,independent:true,
 // The question is visible in full. For newly authored questions the saved
 // generic reading instruction invites the learner to read independently.
 spoken:recorded?prompt:"Read aloud.",
 hint:"Read the passage again. Look for the part that answers the question.",
});
const passage=(text:string,title:string,questions:[string,string[],number,boolean?][],art?:Activity["storyArt"],parts?:string[])=>[
 read(text,title,art,parts),...questions.map(([prompt,choices,answer,recorded])=>question(text,prompt,choices,answer,recorded))
];
const hill="Sam has a red bag. Pat has a map. Sam and Pat jog up a hill. Sam and Pat sit.";
const pond="A frog sat on a rock. A frog can jump. Splash! A frog can swim in a pond.";
const lunch="Ben has a lunch box. Ben has a plum and a bun. Ben can sip milk.";
const chick="A chick has a thin wing. A chick can run in a pen. A rabbit can hop past a pen.";
const bench="Ben can sit on a bench. A duck can swim in a pond.";
const henParts=["A hen can sit.","A hen can sing.","A chick can hop."];
const bugParts=["A bug sat on a log.","A moth sat on a mat.","A fish can swim."];
const foxParts=["A fox can run.","A rat can run.","A rabbit can hop."];
const samParts=["Sam sat. Tim sat.","Sam can tap.","Sam can clap."];
const picnicParts=[lunch,"Ben can pack a bag.",bench];
const day25:Activity[]=[
 ...["rabbit","picnic","sunset","kitten","napkin","basket"].map(word),
 read("A rabbit can hop."),
 read("A bug sat on a log."),
 read("A cat sat in a wet van."),
 read(bench),
 question(bench,"Who can sit on a bench?",["Ben","Sam","Pat"],0),
 question(bench,"What can swim in a pond?",["A cat","A duck","A hen"],1),
];
const day26:Activity[]=[
 read("Sam sat. Pat sat."),
 read("Sam can tap."),
 read("Ben can pack a bag."),
 read("A cat sat in a wet van."),
 read("A moth sat on a mat."),
 read("A bug sat on a log."),
 read(bench),
 question(bench,"Where can a duck swim?",["In a van","On a mat","In a pond"],2),
 read(samParts.join(" "),"Sam and Tim",undefined,samParts),
 question(samParts.join(" "),"What can Sam do?",["Tap and clap","Swim and quack","Hop and sing"],0),
];
const day27:Activity[]=[
 ...passage(hill,"Sam and Pat",[
  ["What colour is the bag?",["Pink","Red","Black"],1,true],
  ["Who has a map?",["Ben","Sam","Pat"],2],
  ["Where do Sam and Pat jog?",["Up a hill","In a van","In a pond"],0],
  ["What do Sam and Pat do at the end?",["Clap","Sit","Swim"],1],
 ],"hill"),
 ...passage(henParts.join(" "),"A hen and a chick",[
  ["What can the hen do?",["Sing","Swim","Pack a bag"],0],
  ["What can the chick do?",["Run in a van","Hop","Clap"],1],
 ],undefined,henParts),
];
const day28:Activity[]=[
 ...passage(pond,"A splash in the pond",[
  ["Where did the frog sit?",["On a rock","In a bag","On a bed"],0,true],
  ["What can the frog do?",["Pack a bag","Sing","Jump and swim"],2],
  ["Where can the frog swim?",["In a box","In a pond","On a mat"],1],
 ],"pond"),
 ...passage(picnicParts.join(" "),"Ben’s picnic",[
  ["What can Ben drink?",["Jam","Milk","Sand"],1,true],
  ["What food does Ben have?",["A plum and a bun","A fish and a nut","A red bag"],0],
  ["Where can Ben sit?",["On a log","In a pond","On a bench"],2],
 ],"lunch",picnicParts),
];
const day29:Activity[]=[
 ...passage(chick,"A chick in a pen",[
  ["What does the chick have?",["A red bag","A thin wing","A wet van"],1],
  ["Where can the chick run?",["On a hill","In a pond","In a pen"],2],
  ["Which animal can hop past a pen?",["A rabbit","A moth","A fish"],0,true],
 ],"chick"),
 ...passage(bugParts.join(" "),"A bug, a moth and a fish",[
  ["Where did the bug sit?",["On a mat","On a log","On a bed"],1],
  ["What sat on a mat?",["A moth","A fish","A duck"],0],
  ["Which can swim?",["A bug","A moth","A fish"],2],
 ],undefined,bugParts),
];
const independentParts=["Ben can run.","Ben can pack a bag.","Sam can clap.","Sam sat. Tim sat."];
const day30:Activity[]=[
 ...passage(foxParts.join(" "),"Read it by yourself",[
  ["Which animal can hop?",["A fox","A rabbit","A rat"],1],
  ["Which two animals can run?",["A fox and a rat","A rabbit and a moth","A chick and a fish"],0],
 ],undefined,foxParts),
 ...passage(independentParts.join(" "),"Read and find the details",[
  ["Who can pack a bag?",["Pat","Tim","Ben"],2],
  ["Who can clap?",["Sam","Ben","Pat"],0],
  ["Who sat?",["Ben and Pat","Sam and Tim","A cat and a rat"],1],
 ],undefined,independentParts),
 ...passage(["A duck can quack.","A duck can sit.",bench].join(" "),"One last reading challenge",[
  ["What can a duck do?",["Quack","Clap","Tap"],0],
  ["Where can Ben sit?",["In a pond","On a bench","On a rock"],1],
  ["What can a duck do in a pond?",["Clap","Tap","Swim"],2],
 ],undefined,["A duck can quack.","A duck can sit.",bench]),
];
const plan:Record<number,Activity[]>={25:day25,26:day26,27:day27,28:day28,29:day29,30:day30};
export function advancedReadingLesson(day:number):Lesson {
 return {
  intro:day===30?"Today, let your child read new words and a new passage before listening to any model.":"Read aloud.",
  parent:"Start directly with the words, sentences or passages shown. Let the child try independently. Use the recorded reading model only when they ask for help or after they finish. Look at the illustration after reading. The child can answer comprehension questions and reread the text as needed. Reading practice is self-reported; comprehension is checked, not speech accuracy. Repeat at no extra credit.",
  activities:plan[day],
 };
}
