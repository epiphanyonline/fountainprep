import {kidsCatalogue,kidsLesson} from "./catalogue";
import {advancedReadingLesson} from "./advancedReading";
export type Activity={prompt:string;visual:string;choices:readonly string[];answer:number;hint:string;spoken?:string;count?:boolean;oral?:boolean;tiles?:string[];tileSounds?:string[];guidedBlend?:boolean;guide?:string;model?:string;groups?:number[];remove?:number;worked?:string;independent?:boolean;phoneme?:string;listenSound?:string;readingText?:boolean;storyArt?:"hill"|"pond"|"lunch"|"chick";storyTitle?:string;modelParts?:string[]};
export type Lesson={intro:string;parent:string;activities:Activity[]};
const Q=(prompt:string,visual:string,choices:string[],answer:number,hint:string,extra:Partial<Activity>={}):Activity=>({prompt,visual,choices,answer,hint,...extra});
const oral=(prompt:string,visual:string,guide:string,model?:string,tiles?:string[],independent=false):Activity=>Q(prompt,visual,["I’ve practised","Help me practise"],0,guide,{oral:true,guide,model,tiles,independent});
const pure:Record<string,[string,string]>={
 m:["moon","Close your lips and hum /m/. Hold the sound; no extra vowel."],a:["ant","Open your mouth for the short vowel in ant or cat, not the letter name."],s:["sun","Keep teeth close and let air hiss /s/. Hold it; do not say ‘suh’."],t:["tap","Touch your tongue behind the top teeth and release a very short /t/, without ‘uh’."],
 i:["ink","Say the short vowel in ink or sit, not ‘eye’."],n:["nest","Touch tongue behind top teeth and hum through your nose /n/."],p:["pin","Close lips and release a short puff /p/, not ‘puh’."],f:["fan","Rest top teeth on lower lip and blow gently /f/."],o:["on","Say the short vowel in on or pot in your usual accent."],c:["cat","Release a short /k/ sound from the back of your mouth."],d:["dog","Tongue behind top teeth, release short voiced /d/."],h:["hat","Let a small breath escape /h/, with no extra vowel."],e:["egg","Say the short vowel in egg or bed, not the letter name."],r:["red","Say the beginning sound of red. Keep it connected to the next vowel."],u:["up","Say the short vowel in up or cup, in your normal accent."],b:["bat","Bring lips together then release a short voiced /b/."],l:["lip","Touch the tip of your tongue behind your top teeth. Say /l/."],g:["gap","Release a short voiced sound from the back of your mouth, as in gap."],k:["kit","Say the short /k/ sound at the start of kit."],ck:["duck","Two letters work together to make one /k/ sound."],j:["jam","Say the first sound in jam."],v:["van","Top teeth meet lower lip; use your voice and let air pass /v/."],w:["wet","Round your lips and move smoothly into the vowel, as in wet."],y:["yes","Say the first sound in yes, not the letter name."],x:["box","At the end of box, hear /k/ then /s/ together."],z:["zip","Make a voiced buzzing /z/ sound."],qu:["quit","Say /k/ then /w/ together, as in quit."],sh:["ship","Round lips a little and let air flow /sh/."],ch:["chip","Release the short sound at the start of chip."],th:["thin","Put tongue tip lightly between teeth and blow softly, as in thin."],ng:["ring","Hum through your nose with the back of your tongue raised, as at the end of ring."],
};
const sound=(g:string,review=false)=>({...oral(review?"Say this sound from memory.":"Look at the letter. Say its sound.",g,pure[g][1]+" The example word is "+pure[g][0]+".",pure[g][0],undefined,review),phoneme:g});
const tiles=(word:string):string[]=>word.toLowerCase().match(/ck|qu|sh|ch|th|ng|ll|ss|ff|zz|[a-z]/g)??[];
export const tileSound=(tile:string)=>/^(ll|ss|ff|zz)$/.test(tile)?tile[0]:tile;
const wordRead=(word:string,independent=false):Activity=>{
 const letters=tiles(word),sounds=letters.map(tileSound);
 return {...oral(independent?"Read this word aloud without help.":"Touch each sound, then read the whole word.",word,"Say the sounds, join them from left to right, then say "+word+" naturally. "+(letters.some((t,i)=>t!==sounds[i])?"The two identical letters are one sound. ":"")+"Uppercase letters have the same sounds as lowercase letters. Repeat until it flows.",word,letters,independent),tileSounds:sounds,guidedBlend:!independent};
};
const sentence=(line:string,check=false):Activity=>({...oral("Read aloud.",line,"Let the child decode each word. Then reread smoothly. If stuck, point to the letters and blend, rather than guessing from the picture.",line,undefined,check),readingText:true});
const wordFind=(word:string,other:string[],pos:number)=>{
 const opts=[...other];opts.splice(pos,0,word);
 return Q("Listen to the word. Find its spelling.","👂",opts,pos,"Say the word slowly, listen for each sound, and match the letters.",{spoken:"Listen, then choose: "+word,guide:"Say the word "+word+" aloud without pointing to the answer."});
};
// Independently authored scope and sequence. Every decoding word only uses taught graphemes.
const readingPlan:{sounds:string[];words:string[];line?:string;meaning?:[string,string[],number];review?:boolean}[]=[
 {sounds:["m","a","s"],words:["am","Sam","am","Sam"]},
 {sounds:["t"],words:["at","mat","sat","Tam"],line:"Sam sat."},
 {sounds:["i","n"],words:["in","sit","tin","sin","ant"],line:"Sam sat. Tim sat."},
 {sounds:["p"],words:["pin","pan","pat","tap","nap"],line:"Sam sat. Pat sat."},
 {sounds:["f","o"],words:["fan","fin","fit","pot","top"],line:"Sam sat on top."},
 {sounds:["c","d"],words:["cat","cot","cap","cod","dot","dip"],line:"A cat sat."},
 {sounds:[],words:["mat","sip","nod","fan","pin","cat"],line:"Sam can tap.",review:true},
 {sounds:["h","e"],words:["hat","hen","pen","pet","net","hem"],line:"A hen can sit."},
 {sounds:["r","u"],words:["rat","run","rut","cup","red","sun"],line:"A rat can run."},
 {sounds:["b"],words:["bat","bed","bun","bib","cab","rub"],line:"Ben can run."},
 {sounds:["l","g"],words:["leg","log","bag","lip","lap","gum"],line:"A bug sat on a log."},
 {sounds:["k","ck"],words:["kit","kid","kick","sock","back","duck"],line:"A duck can sit."},
 {sounds:["j","v"],words:["jam","jet","jug","van","vet","vat"],line:"A vet can jog."},
 {sounds:["w","y"],words:["wet","win","web","yes","yet","yap"],line:"A cat sat in a wet van."},
 {sounds:["x","z"],words:["box","fox","six","zip","zap","zig"],line:"A fox can run."},
 {sounds:["qu"],words:["quit","quiz","quid","quick","quack"],line:"A duck can quack."},
 {sounds:[],words:["net","pig","cup","fox","bat","kid","jam"],line:"Ben can pack a bag.",review:true},
 {sounds:["sh"],words:["ship","shop","shut","fish","rush","dash"],line:"A fish can swim."},
 {sounds:["ch"],words:["chin","chat","chip","chop","rich","much"],line:"A chick can hop."},
 {sounds:["th"],words:["thin","thick","thud","moth","tenth","fifth"],line:"A moth sat on a mat."},
 {sounds:["ng"],words:["sing","ring","wing","bang","long","song"],line:"A hen can sing."},
 {sounds:[],words:["sand","hand","tent","nest","jump","milk"],line:"A frog can jump.",review:true},
 {sounds:[],words:["stop","spin","step","frog","clap","swim"],line:"Sam can clap.",review:true},
 {sounds:[],words:["bell","hill","doll","mess","hiss","fuzz"],line:"A bell can ring.",review:true},

];
function readingLesson(day:number):Lesson{
 if(day>=25)return advancedReadingLesson(day);
 const p=readingPlan[day-1],prior=readingPlan.slice(0,day-1).flatMap(x=>x.sounds);
 const activities:Activity[]=[];
 // Teach today's new sound(s) first. Show how they make actual words
 // immediately, before recall checks. Review-only lessons begin with words.
 const known=[...prior,...p.sounds];
 const addSoundChoices=()=>{
  if(known.length<3)return;
  p.sounds.forEach((g,i)=>{
   const distractors=known.filter(x=>x!==g).slice(-2);const pos=(day+i)%3;const options=[...distractors];options.splice(pos,0,g);
   activities.push(Q("Listen to the sound. Tap its letter or letters.","",options,pos,"Listen again to the sound. "+pure[g][1],{listenSound:g,guide:"Say only the target sound for "+g+". "+pure[g][1]+" Do not say the name of the letter or point to the answer."}));
  });
 };
 if(day===1){
  p.sounds.forEach(g=>activities.push(sound(g)));addSoundChoices();
  activities.push(sound("m",true),sound("s",true),sound("a",true));
  activities.push({...oral("Join two sounds. Say the word.","am","Say the short a, then hold /m/ while joining them. Say am at normal speed.","am",["a","m"]),guidedBlend:true,tileSounds:["a","m"]});
  p.words.forEach((w,i)=>activities.push(wordRead(w,i>=2)));
 }else{
  p.sounds.forEach(g=>activities.push(sound(g)));
  // Include at least one model for every newly introduced grapheme.
  // The first three examples provide substantial guided decoding practice;
  // the remaining words check independent application.
  const targeted:Record<number,string[]>={17:["net","pig","cup","fox","bat"],22:["sand","tent","jump"],23:["stop","spin","frog"],24:["bell","mess","fuzz"]};
  const guided=new Set(targeted[day]??p.words.slice(0,Math.min(3,p.words.length)));
  for(const g of p.sounds){if(![...guided].some(w=>tiles(w).includes(g))){const w=p.words.find(w=>tiles(w).includes(g));if(w)guided.add(w);}}
  p.words.filter(w=>guided.has(w)).forEach(w=>activities.push(wordRead(w)));
  p.words.filter(w=>!guided.has(w)).forEach(w=>activities.push(wordRead(w,true)));
  // One or two recognition checks reinforce today's sounds rather than
  // repeating the opening day's isolated phoneme drills.
  addSoundChoices();
 }
 // Retrieval from a spoken whole word, never a picture or letter name.
 const choices=[...new Set(p.words.map(w=>w.toLowerCase()))];
 if(choices.length>=3){
  const idx=day%choices.length;const target=choices[idx];const alternatives=choices.filter(w=>w!==target).slice(0,2);
  activities.push(wordFind(target,alternatives,day%3));
 }
 if(p.line){
  if(/\b[Aa]\b/.test(p.line))activities.push(oral("Learn this small word.","a","When a stands alone before a noun, it is usually pronounced with a weak vowel. Model the word in a phrase: a cat.","a cat"));
  if(/\bhas\b/i.test(p.line))activities.push(oral("Read this word.","has","Blend h, short a, then the voiced z sound spelled s.","has",["h","a","s"]));
  activities.push(sentence(p.line,true));
 }
 if(p.meaning){const [prompt,options,answer]=p.meaning;activities.push(Q(prompt,p.line??"",options,answer,"Read the text again and look for the detail.",{guide:"Ask the question aloud after your child reads the text."}));}
 return {intro:day===30?"Today, let your child read new words and a new passage before listening to any model.":p.sounds.length?"We will practise letter sounds, join them into words, and then read aloud.":"Today we will recall familiar sounds and read new words. Take your time.",parent:"Work for about 10–20 minutes, or split practice into shorter sessions. Model pure sounds without an added vowel. Ask your child to say sounds and words aloud. They can practise without repeating adult approval. The Listen button plays recorded instruction and letter sounds when available. Use the grown-up guide only for any missing sound or extra help. Repeat any difficult sound, blend or text. No guessing from pictures. Progress is a teaching check, not automated speech assessment.",activities};
}
const numQ=(prompt:string,visual:string,n:number,hint:string,i:number,extra:Partial<Activity>={})=>{
 const other=[Math.max(0,n-1),n+1,n+2].filter(x=>x!==n).slice(0,2);
 const pos=i%3;const choices=other.map(String);choices.splice(pos,0,String(n));return Q(prompt,visual,choices,pos,hint,extra);
};
const c=(n:number,i:number)=>numQ("Touch and count. How many?",Array(n).fill("●").join(" "),n,"Count each dot once. The last number tells you how many.",i,{count:true});
const eq=(a:number,b:number,op:"+"|"−"|"×",i:number,picture=false):Activity=>{
 const n=op==="+"?a+b:op==="−"?a-b:a*b;
 const hint=op==="+"?"Start at "+a+" and count "+b+" more to reach "+n+".":op==="−"?"Start at "+a+", remove "+b+" and count "+n+" left.":"There are "+a+" equal groups of "+b+". Count "+Array.from({length:a},(_,j)=>(j+1)*b).join(", ")+"; the total is "+n+".";
 return numQ(op==="+"?"How many altogether?":op==="−"?"How many are left?":"How many in all the equal groups?",a+" "+op+" "+b+" = ?",n,hint,i,{spoken:op==="+"?a+" plus "+b+" equals what?":op==="−"?a+" minus "+b+" equals what?":a+" groups of "+b+". How many altogether?",...(picture?{groups:op==="+"?[a,b]:op==="−"?[a]:Array(a).fill(b),...(op==="−"?{remove:b}:{})}:{})});
};
const missing=(total:number,part:number,i:number)=>numQ("Find the missing part.",part+" + ? = "+total,total-part,"Count from "+part+" up to "+total+". You need "+(total-part)+" more.",i);
const ord=(n:number,i:number)=>numQ("Which number is missing?",(n-1)+"  ?  "+(n+1),n,"Say the number that comes just after "+(n-1)+".",i);
const cmp=(a:number,b:number,i:number)=>Q("Which number is greater?",a+"    "+b,[String(a),String(b)],a>b?0:1,"Count or compare the two numbers. "+Math.max(a,b)+" is greater.",{groups:i<2?[a,b]:undefined});
const add=(pairs:number[][],start=0)=>pairs.map(([a,b],i)=>eq(a,b,"+",i+start,i<4));
const sub=(pairs:number[][],start=0)=>pairs.map(([a,b],i)=>eq(a,b,"−",i+start,i<4));
const mult=(pairs:number[][],start=0)=>pairs.map(([a,b],i)=>eq(a,b,"×",i+start,i<4));
const groupPractice=(pairs:number[][])=>pairs.map(([a,b],i)=>({...eq(a,b,"×",i,true),visual:a+" groups of "+b,groups:Array(a).fill(b),prompt:"Count the equal groups. How many dots altogether?"}));
const sequence=(step:number,n:number,i:number)=>numQ("What number comes next?",Array.from({length:n},(_,j)=>(j+1)*step).join("  ,  ")+"  ,  ?",(n+1)*step,"Add "+step+" each time.",i);
const mathsPlan:{intro:string;activities:Activity[]}[]=[
 {intro:"Count each dot once. Three dots means the number 3.",activities:[1,2,3,4,5,3,5,4,2,1].map(c)},
 {intro:"Count from 1 to 10. The last number is the total.",activities:[6,7,8,9,10,8,3,9,7,10].map(c)},
 {intro:"Zero means none. Numbers follow an order: 0, 1, 2, 3.",activities:[c(0,0),...Array.from({length:9},(_,i)=>ord(i+1,i))]},
 {intro:"A number can be split into parts. Two and three make five.",activities:[cmp(2,5,0),cmp(6,4,1),cmp(9,10,2),cmp(7,3,3),...[[5,1],[5,2],[5,3],[5,4],[4,2],[6,4]].map(([t,p],i)=>missing(t,p,i))]},
 {intro:"Addition joins parts. Two dots and one dot make three. We write 2 + 1 = 3.",activities:add([[1,1],[2,1],[1,2],[2,2],[3,1],[1,3],[2,3],[3,2],[4,1],[0,4]])},
 {intro:"To add one, say the next number. To add two, count two steps.",activities:add([[1,1],[2,2],[4,1],[5,2],[3,1],[6,2],[7,1],[8,2],[9,1],[2,1]])},
 {intro:"Make five in different ways. Three plus two equals five.",activities:add([[1,4],[2,3],[3,2],[4,1],[5,0],[2,2],[1,3],[0,3],[1,2],[3,1]])},
 {intro:"Join groups to make totals up to ten. Six plus four makes ten.",activities:add([[6,4],[5,3],[4,4],[7,2],[3,6],[5,5],[1,8],[2,7],[6,2],[4,5]])},
 {intro:"Keep the larger number in your head, then count on. Seven plus two: eight, nine.",activities:add([[7,2],[5,2],[6,3],[8,1],[4,3],[5,4],[7,3],[8,2],[9,1],[6,4]])},
 {intro:"Find the part that is missing. Three plus two makes five.",activities:[[5,3],[4,1],[6,4],[7,2],[8,3],[10,6],[9,5],[10,8],[7,4],[6,1]].map(([t,p],i)=>missing(t,p,i))},
 {intro:"Practise addition without a model first. Use dots only when you need help.",activities:add([[2,4],[4,5],[6,1],[1,7],[9,1],[0,7],[3,3],[5,4],[2,8],[8,2]])},
 {intro:"Subtraction takes away. Five dots take away two leaves three. We write 5 − 2 = 3.",activities:sub([[3,1],[4,1],[5,2],[4,2],[2,1],[5,1],[3,2],[5,3],[4,3],[3,3]])},
 {intro:"When we subtract, start with the whole and remove the part.",activities:sub([[5,1],[5,2],[5,3],[5,4],[5,5],[4,3],[3,2],[2,2],[4,1],[5,0]])},
 {intro:"We can take away from numbers up to ten. Eight take away three leaves five.",activities:sub([[8,3],[10,4],[7,2],[9,4],[6,2],[8,5],[10,7],[9,1],[7,7],[6,6]])},
 {intro:"Count back to subtract. Start at eight; back one is seven, back two is six.",activities:sub([[8,2],[6,1],[10,2],[7,1],[9,3],[6,3],[7,2],[10,1],[9,2],[8,4]])},
 {intro:"The whole is made from two parts. Eight minus three leaves five.",activities:[...sub([[8,3],[7,4],[9,2],[10,5],[6,4]]),...[[8,3],[7,4],[9,2],[10,5],[6,4]].map(([t,p],i)=>missing(t,p,i))]},
 {intro:"Addition and subtraction are connected. 3 + 4 = 7, so 7 − 4 = 3.",activities:[...add([[3,4],[2,6],[1,8],[5,5],[4,2]]),...sub([[7,4],[8,6],[9,8],[10,5],[6,2]],5)]},
 {intro:"Look at the sign. Plus joins, minus takes away.",activities:[...add([[3,5],[4,2],[8,2],[7,1],[5,3]]),...sub([[9,5],[10,6],[8,2],[7,1],[6,5]],5)]},
 {intro:"Ten and some more make teen numbers. Ten and four make fourteen.",activities:[c(11,0),c(15,1),c(20,2),ord(13,3),ord(17,4),...add([[10,2],[10,5],[10,7],[10,9],[10,10]],5)]},
 {intro:"Count on to add within twenty. From twelve, add three to reach fifteen.",activities:add([[12,3],[10,6],[11,4],[13,5],[14,5],[15,2],[12,6],[18,2],[9,4],[8,5]])},
 {intro:"Subtract within twenty. Seventeen take away four leaves thirteen.",activities:sub([[17,4],[15,3],[20,5],[12,2],[18,6],[16,5],[19,9],[14,7],[13,4],[20,10]])},
 {intro:"Use maths in everyday problems. Decide whether to join or take away.",activities:[...[[6,2],[8,4],[12,3],[5,6],[9,7]].map(([a,b],i)=>({...eq(a,b,"+",i,i<2),prompt:"You have "+a+" apples. You get "+b+" more. How many now?",spoken:"You have "+a+" apples. You get "+b+" more. How many now?"})),...[[9,2],[15,3],[7,4],[20,6],[14,5]].map(([a,b],i)=>({...eq(a,b,"−",i,i<2),prompt:"You have "+a+" blocks. You give away "+b+". How many left?",spoken:"You have "+a+" blocks. You give away "+b+". How many left?"}))]},
 {intro:"Equal groups have the same number in each group. Two groups of three make six.",activities:groupPractice([[2,2],[2,3],[3,2],[3,3],[4,2],[2,4],[1,5],[5,1],[3,4],[4,3]])},
 {intro:"Doubling means two equal groups. Double three is three plus three, or six.",activities:add([[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10]])},
 {intro:"Count in twos: 2, 4, 6, 8, 10. Each new group adds two.",activities:[...groupPractice([[1,2],[2,2],[3,2],[4,2],[5,2]]),...Array.from({length:5},(_,i)=>sequence(2,i+2,i))]},
 {intro:"Count in fives: 5, 10, 15, 20. Each new group adds five.",activities:[...groupPractice([[1,5],[2,5],[3,5],[4,5],[5,5]]),...Array.from({length:5},(_,i)=>sequence(5,i+2,i))]},
 {intro:"Count in tens: 10, 20, 30, 40, 50. Each group adds ten.",activities:[...groupPractice([[1,10],[2,10],[3,10],[4,10],[5,10]]),...Array.from({length:5},(_,i)=>sequence(10,i+2,i))]},
 {intro:"Multiplication is equal groups. Three groups of two are 2 + 2 + 2 = 6. We can write 3 × 2 = 6.",activities:mult([[3,2],[2,5],[5,2],[4,2],[2,10],[5,5],[3,5],[4,5],[6,2],[3,10]])},
 {intro:"Practise the two, five and ten groups. Think about what the multiplication means.",activities:mult([[2,5],[3,2],[4,10],[3,5],[6,2],[7,5],[8,2],[5,10],[9,2],[10,5]])},
 {intro:"Try these questions independently. Use your fingers if helpful, and explain one answer to your grown-up.",activities:[...add([[7,5],[8,9],[6,3]]),...sub([[13,5],[10,4],[16,3]],3),...mult([[3,2],[4,5],[3,10],[5,2]],6)].map(a=>({...a,groups:undefined,remove:undefined,independent:true}))},
];
function mathsLesson(day:number):Lesson{
 const p=mathsPlan[day-1];return {intro:p.intro,parent:"Work for about 10–20 minutes, or use shorter sessions. Use safe physical objects before pictures and numbers; ask the child to explain how they know. On review days, let the child try before helping. Repeat until comfortable, rather than rushing to the next day.",activities:p.activities};
}
export function getKidsContent(id:unknown){const meta=kidsLesson(id);return meta?{...meta,...(meta.track==="reading"?readingLesson(meta.number):mathsLesson(meta.number))}:undefined;}
export const allKidsLessons=kidsCatalogue.map(x=>getKidsContent(x.id)!);
