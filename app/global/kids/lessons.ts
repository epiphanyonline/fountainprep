import {kidsCatalogue,kidsLesson} from "./catalogue";
export type Activity={prompt:string;visual:string;choices:readonly string[];answer:number;hint:string;spoken?:string;count?:boolean};
export type Lesson={intro:string;parent:string;activities:Activity[]};
const Q=(prompt:string,visual:string,choices:string[],answer:number,hint:string,spoken?:string):Activity=>({prompt,visual,choices,answer,hint,spoken});
const C=(n:number,icon:string,choices:string[],answer:number):Activity=>({...Q("How many can you count?",Array(n).fill(icon).join(" "),choices,answer,"Touch each picture once, saying the next number."),count:true});
const order=(a:number,b:number,choices:string[],answer:number)=>Q("Which number is missing?",a+"  ?  "+b,choices,answer,"Count aloud from the first number.");
const compare=(a:number,b:number,ask:"more"|"fewer")=>Q("Which side has "+ask+"?",Array(a).fill("🍎").join(" ")+"  |  "+Array(b).fill("🍐").join(" "),["Left","Right"],ask==="more"?Number(b>a):Number(b<a),"Count both groups. Compare their totals.");
const bank:Record<string,Lesson>={
 "reading-1":{intro:"Pictures help us talk about what we hear. A bell rings, a dog barks and rain patters. Listen carefully.",parent:"Make a gentle sound with an object and invite your child to identify it. You can read aloud if the device has no local voice.",activities:[
 Q("Which animal barks?","🐶  🐱  🐥",["Dog","Cat","Chick"],0,"Think of the animal that says woof."),
 Q("What makes a ringing sound?","🔔  🍌  🧸",["Banana","Bell","Teddy"],1,"A bell rings when it moves."),
 Q("Which animal makes a meow?","🐸  🐱  🐶",["Frog","Dog","Cat"],2,"Listen to the word meow. Think of a cat."),
 Q("Which makes a splashing sound?","💧  📖  🧦",["Water","Book","Sock"],0,"Water can splash when it moves."),
 Q("Which animal says quack?","🐶  🦆  🐈",["Dog","Duck","Cat"],1,"A duck quacks.")]},
 "reading-2":{intro:"Words can sound alike at the end. We can also clap the parts of a word. Try cat and hat; they rhyme.",parent:"Say each word naturally and clap syllables together. Let your child hear the words before choosing.",activities:[
 Q("Which word rhymes with cat?","🐱",["hat","dog","sun"],0,"Cat and hat end with the same sounds."),
 Q("Which word rhymes with sun?","☀️",["fish","fun","bed"],1,"Say sun and fun."),
 Q("Clap the parts of banana. How many?","🍌",["1","2","3"],2,"Ba-na-na: three claps."),
 Q("Clap the parts of apple. How many?","🍎",["2","3","1"],0,"Ap-ple: two claps."),
 Q("Which rhymes with bee?","🐝",["cup","tree","ball"],1,"Bee and tree end alike.")]},
 "reading-3":{intro:"This is lowercase m. Moon and map start with the same sound. Say the first sound with your grown-up.",parent:"Model the initial sound in moon without adding an extra vowel. The speaker reads words, not a calibrated phoneme recording.",activities:[
 Q("Find the letter m.","m",["s","m","a"],1,"Look for the letter with two humps."),
 Q("Which starts like moon?","🌙",["map","sun","tap"],0,"Say moon, then map."),
 Q("Which picture starts with m?","🐶  🐭  🐟",["dog","mouse","fish"],1,"Mouse begins like moon."),
 Q("Find the uppercase partner of m.","m",["A","S","M"],2,"Uppercase M has tall points."),
 Q("Which word starts like map?","🗺️",["mat","cat","sat"],0,"Map and mat begin with m.")]},
 "reading-4":{intro:"This is lowercase s. Sun and sock begin with the same sound. Practise the first sound with your grown-up.",parent:"Show the shape of s and model the starting sound in sun; do not rely on text-to-speech for isolated sounds.",activities:[
 Q("Find the letter s.","s",["m","a","s"],2,"Look for the curved, winding letter."),
 Q("Which starts like sun?","☀️",["sock","map","cat"],0,"Sun and sock begin alike."),
 Q("Which begins with s?","🐍  🐭  🐶",["mouse","snake","dog"],1,"Say snake slowly."),
 Q("Find the uppercase partner of s.","s",["S","M","T"],0,"Uppercase S has a similar shape."),
 Q("Which starts like sock?","🧦",["mat","sand","tap"],1,"Sand begins like sock.")]},
 "reading-5":{intro:"This is lowercase a. The words apple and ant begin with the short vowel sound in cat.",parent:"Use a natural accent. Say apple, ant and cat, and invite the child to notice the shared sound.",activities:[
 Q("Find lowercase a.","a",["s","a","m"],1,"Look for the rounded letter and its stem."),
 Q("Which begins like apple?","🍎",["ant","sun","moon"],0,"Say apple and ant slowly."),
 Q("Which letter is at the start of ant?","🐜",["m","s","a"],2,"Ant starts with a."),
 Q("Find the uppercase partner of a.","a",["A","S","M"],0,"Uppercase A has a crossbar."),
 Q("Which word has the sound in cat?","🐱",["sun","mat","moon"],1,"Cat and mat share the middle sound.")]},
 "reading-6":{intro:"This is lowercase t. Tap and top begin with t. Say each word carefully with a grown-up.",parent:"Model the first sound in tap, then compare with the first sound in map.",activities:[
 Q("Find lowercase t.","t",["m","t","s"],1,"Look for the tall letter with a crossbar."),
 Q("Which starts like tap?","🚰",["sun","map","top"],2,"Tap and top begin alike."),
 Q("Find the uppercase partner of t.","t",["T","A","M"],0,"Uppercase T has a wide top."),
 Q("Which ends with t?","",["map","sun","mat"],2,"Say mat slowly and hear the last sound."),
 Q("Which starts like top?","",["tap","sat","map"],0,"Both tap and top start with t.")]},
 "reading-7":{intro:"Join the sounds in a word without long gaps. Look at a and t, then blend them into at. Try m-a-t, mat.",parent:"Model sound blending, not the letter names. These are original short practice words; let the child say them before tapping.",activities:[
 Q("Join a and t. Choose the word.","a + t",["at","am","sat"],0,"Blend the first sound straight into the last."),
 Q("Join m, a and t.","m + a + t",["sat","mat","am"],1,"Start with m, then blend a and t."),
 Q("Join s, a and t.","s + a + t",["mat","at","sat"],2,"Start with s, then join the other sounds."),
 Q("Which word matches the picture?","🧘",["mat","at","am"],0,"A mat is something we can sit on."),
 Q("Join a and m.","a + m",["at","am","mat"],1,"Blend a into m.")]},
 "reading-8":{intro:"This is lowercase p. Pig and pan start with p. We can now blend more words, such as map and tap.",parent:"Model the initial sound in pig; practise blending map and tap using the sound sequence rather than names.",activities:[
 Q("Find lowercase p.","p",["t","p","m"],1,"Look for a round part above a long stem."),
 Q("Which begins like pig?","🐷",["pan","mat","sat"],0,"Pig and pan start alike."),
 Q("Blend m, a and p.","m + a + p",["mat","tap","map"],2,"Change the last sound to p."),
 Q("Which word matches the picture?","🗺️",["map","mat","tap"],0,"This is a map."),
 Q("Blend t, a and p.","t + a + p",["sat","tap","map"],1,"Start with t and finish with p.")]},
 "reading-9":{intro:"This is lowercase n. Nose and nest start with n. Blend sounds to read nap, pan and man.",parent:"Model the first sound in nose, then blend nap and pan together.",activities:[
 Q("Find lowercase n.","n",["n","m","s"],0,"Look for one hump."),
 Q("Which begins like nose?","👃",["sun","nest","map"],1,"Nose and nest begin alike."),
 Q("Blend n, a and p.","n + a + p",["tap","map","nap"],2,"Start with n and finish with p."),
 Q("Which word matches a pan?","🍳",["pan","nap","man"],0,"A pan is used for cooking."),
 Q("Blend m, a and n.","m + a + n",["mat","man","map"],1,"The last sound is n.")]},
 "reading-10":{intro:"You have met several letter sounds. Look carefully, blend the sounds and choose each word. Take your time.",parent:"Check whether your child can read the short words without your help. Repeat earlier lessons if blending is difficult.",activities:[
 Q("Which word matches the picture?","🗺️",["mat","map","nap"],1,"Blend the sounds then think of the picture."),
 Q("Which word matches the picture?","🍳",["pan","tap","sat"],0,"Look for the word pan."),
 Q("Blend s, a and t.","s + a + t",["tap","mat","sat"],2,"Start with s."),
 Q("Which word matches the picture?","🚰",["nap","tap","map"],1,"A tap lets water flow."),
 Q("Which word tells what the cat did?","🐱 🧺  Cat sat.",["sat","map","pan"],0,"Read the last word of the sentence.")]},
 "maths-1":{intro:"One apple, two apples, three apples. We can count each apple once. The last number tells us how many.",parent:"Use three safe household objects and count by moving one at a time.",activities:[C(1,"🍎",["1","2","3"],0),C(2,"🍐",["3","2","1"],1),C(3,"⭐",["1","2","3"],2),C(2,"🐟",["2","3","1"],0),C(3,"🟣",["2","3","1"],1)]},
 "maths-2":{intro:"Give one object to each friend. If everyone gets one, there are enough.",parent:"Place three cups and three spoons; invite the child to match one spoon to each cup.",activities:[
 Q("How many carrots for these rabbits?","🐰 🐰",["1","2","3"],1,"One carrot for each rabbit."),
 Q("How many cups for these friends?","🐻 🐻 🐻",["3","2","1"],0,"Match one cup to each bear."),
 Q("Two birds and two seeds: enough?","🐦 🐦  |  🌰 🌰",["Yes","No"],0,"One seed for each bird."),
 Q("How many more apples are needed?","🐻 🐻 🐻  |  🍎 🍎",["2","1","3"],1,"Give two bears an apple; one bear still needs one."),
 Q("How many bowls for four cats?","🐱 🐱 🐱 🐱",["2","3","4"],2,"One bowl for each cat.")]},
 "maths-3":{intro:"Count slowly from one to five. Touch each picture once and stop at the last picture.",parent:"Count small objects in a row and then scattered groups.",activities:[C(4,"🍓",["3","4","5"],1),C(5,"⭐",["5","4","3"],0),C(3,"🦋",["4","5","3"],2),C(1,"🌻",["2","1","5"],1),C(5,"🟢",["3","5","4"],1)]},
 "maths-4":{intro:"A numeral is a symbol for a number. The symbol 4 tells us there are four things.",parent:"Match number cards to groups of household objects.",activities:[
 Q("Which group shows 3?","3",["🍎 🍎","🍎 🍎 🍎","🍎 🍎 🍎 🍎"],1,"Count each group."),
 Q("Which group shows 5?","5",["⭐ ⭐ ⭐ ⭐ ⭐","⭐ ⭐ ⭐","⭐ ⭐"],0,"Find five stars."),
 C(4,"🐟",["2","3","4"],2),
 Q("Which group shows 2?","2",["🟣","🟣 🟣","🟣 🟣 🟣"],1,"Count two circles."),
 C(1,"🐸",["1","3","4"],0)]},
 "maths-5":{intro:"We can count beyond five. Say six, seven, eight, nine and ten. Tap each object once.",parent:"Make a group of ten safe objects and count together.",activities:[C(6,"🍎",["5","6","7"],1),C(7,"🐟",["7","8","9"],0),C(8,"⭐",["9","7","8"],2),C(9,"🟢",["8","9","10"],1),C(10,"🌻",["10","8","9"],0)]},
 "maths-6":{intro:"Numbers follow an order. After three comes four; before three comes two.",parent:"Use numbered cards from 1–10 and ask your child to place them in order.",activities:[order(1,3,["4","2","5"],1),order(4,6,["5","7","3"],0),order(6,8,["5","8","7"],2),order(8,10,["7","9","6"],1),order(2,4,["3","5","1"],0)]},
 "maths-7":{intro:"More means a bigger number of things. Fewer means a smaller number. Counting both groups helps us compare.",parent:"Make two groups of objects, match them one-to-one and compare.",activities:[compare(2,4,"more"),compare(5,3,"more"),compare(1,3,"fewer"),compare(4,2,"fewer"),compare(3,5,"more")]},
 "maths-8":{intro:"Moving things around does not change how many there are. Count before and after moving the objects.",parent:"Spread out four objects, then gather them. Ask whether the quantity changed.",activities:[
 Q("Are there the same number?","⭐ ⭐ ⭐ | ⭐     ⭐     ⭐",["Same","Different"],0,"Count both groups."),
 Q("Are there the same number?","🍎 🍎 | 🍎 🍎 🍎",["Same","Different"],1,"The right side has three."),
 Q("Four shells move into a line. How many now?","🐚 🐚 🐚 🐚",["3","4","5"],1,"None were added or taken away."),
 Q("Which group has as many as these?","🐟 🐟 🐟",["⭐ ⭐","⭐ ⭐ ⭐","⭐ ⭐ ⭐ ⭐"],1,"Look for three stars."),
 Q("Five toys are spread out. How many toys?","🧸 🧸 🧸 🧸 🧸",["5","4","6"],0,"Spacing does not change the number.")]},
 "maths-9":{intro:"We can make five by joining smaller groups. Three and two make five. Four and one also make five.",parent:"Use five counters and split into two groups in different ways.",activities:[
 Q("Three and how many make five?","🍎 🍎 🍎  +  ?",["1","2","3"],1,"Count up from three: four, five."),
 Q("Four and how many make five?","⭐ ⭐ ⭐ ⭐  +  ?",["1","2","4"],0,"One more than four is five."),
 Q("One and how many make five?","🐟  +  ?",["2","3","4"],2,"Count four more."),
 Q("Two and three make how many?","🟢 🟢 + 🟣 🟣 🟣",["4","5","6"],1,"Count every circle."),
 Q("Which pair makes five?","5",["2 and 2","3 and 3","2 and 3"],2,"Join the two groups and count.")]},
 "maths-10":{intro:"You are a number detective! Count, compare, order numbers and make five. Think, then choose.",parent:"Let your child answer independently. Use the result as practice feedback, not a formal developmental assessment.",activities:[
 C(8,"⭐",["7","8","9"],1),order(3,5,["4","3","6"],0),compare(2,5,"fewer"),
 Q("Which group is equal to four?","4",["🍎 🍎 🍎","🍎 🍎 🍎 🍎 🍎","🍎 🍎 🍎 🍎"],2,"Count each apple."),
 Q("Two and how many make five?","🟢 🟢 + ?",["1","3","4"],1,"Count three more circles.")]}
};
export function getKidsContent(id:unknown){const meta=kidsLesson(id);return meta&&bank[meta.id]?{...meta,...bank[meta.id]}:undefined;}
export const allKidsLessons=kidsCatalogue.map(x=>getKidsContent(x.id)!);
