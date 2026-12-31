export const kidsTracks=[
 {id:"reading",title:"Learn to Read",subtitle:"Build sound and word fluency, then read sentences, paragraphs and illustrated stories.",icon:"📚",color:"reading"},
 {id:"maths",title:"Maths Confidence",subtitle:"Count, add, subtract and make equal groups.",icon:"🧩",color:"maths"},
] as const;
export type KidsTrack=typeof kidsTracks[number]["id"];
const reading=["Start with m, a, s","Blend with t","Add i and n","Read with p","Read with f and o","Add c and d","Review short words","Add h and e","Add r and u","Read with b","Add l and g","Add k and ck","Add j and v","Add w and y","Add x and z","Read with qu","Review all short vowels","Read sh","Read ch","Read th","Read ng","Read words ending in two sounds","Read words starting with two sounds","Read double letters","Longer short-vowel words and sentences","Read simple and longer sentences","Read short paragraphs","Read illustrated short stories","Reading comprehension","Independent reading check"];
const maths=["Count and recognise 1–5","Count and recognise 6–10","Zero and number order","Compare and make number bonds","Join two groups","Add one and two","Add within 5","Add within 10","Count on to add","Missing addends","Review addition","Take away objects","Subtract within 5","Subtract within 10","Count back","Find the missing part","Addition and subtraction families","Mixed practice within 10","Count and compose to 20","Add within 20","Subtract within 20","Everyday addition and subtraction","Make equal groups","Double numbers","Count in twos","Count in fives","Count in tens","Repeated addition and multiplication","Mixed multiplication practice","Independent maths check"];
export const kidsCatalogue=kidsTracks.flatMap(track=>(track.id==="reading"?reading:maths).map((title,index)=>({id:track.id+"-"+(index+1),track:track.id,title,number:index+1})));
export type KidsLessonMeta=typeof kidsCatalogue[number];
export function kidsLesson(id:unknown){return typeof id==="string"?kidsCatalogue.find(lesson=>lesson.id===id):undefined;}
export const kidsCost=1;
export function kidsPreview(env:Record<string,string|undefined>){return env.NODE_ENV==="development"||(env.VERCEL_ENV==="preview"&&["preview/fountain-kids-mvp","preview/fountain-kids-voice-integration"].includes(env.VERCEL_GIT_COMMIT_REF??""));}
export function kidsEnabled(env:Record<string,string|undefined>){return env.FOUNTAIN_KIDS_ENABLED==="true";}
