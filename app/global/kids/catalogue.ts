export const kidsTracks=[
 {id:"reading",title:"Learn to Read",subtitle:"Listen, discover sounds and read your first words.",icon:"📚",color:"reading"},
 {id:"maths",title:"Maths Confidence",subtitle:"Count, compare and explore numbers through play.",icon:"🧩",color:"maths"},
] as const;
export type KidsTrack=typeof kidsTracks[number]["id"];
const reading=["Listening explorers","Rhymes and syllables","Meet the letter m","Meet the letter s","Meet the letter a","Meet the letter t","Blend your first words","Meet the letter p","Meet the letter n","Reading adventure review"];
const maths=["Numbers 1 to 3","One for each","Count to five","Match numbers to groups","Count to ten","Numbers in order","More and fewer","Same number, new arrangement","Make five","Number detective review"];
export const kidsCatalogue=kidsTracks.flatMap(track=>(track.id==="reading"?reading:maths).map((title,index)=>({id:track.id+"-"+(index+1),track:track.id,title,number:index+1})));
export type KidsLessonMeta=typeof kidsCatalogue[number];
export function kidsLesson(id:unknown){return typeof id==="string"?kidsCatalogue.find(lesson=>lesson.id===id):undefined;}
export const kidsCost=1;
export function kidsPreview(env:Record<string,string|undefined>){return env.NODE_ENV==="development"||(env.VERCEL_ENV==="preview"&&env.VERCEL_GIT_COMMIT_REF==="preview/fountain-kids-mvp");}
export function kidsEnabled(env:Record<string,string|undefined>){return env.FOUNTAIN_KIDS_ENABLED==="true";}
