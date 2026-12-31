import {describe,it,expect,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {kidsCatalogue,kidsEnabled,kidsLesson,kidsPreview} from "./catalogue";
import {allKidsLessons,getKidsContent} from "./lessons";
import {kidsLessonAudio,soundChoicePrompt} from "./recordedAudio";
import {kidsDemoDocument,kidsPlayDocument} from "./lessonDocument";
import GlobalHome from "../GlobalHome";
import {readFileSync} from "node:fs";
describe("Fountain Kids 30-day curriculum",()=>{
 it("contains two coherent thirty-day pathways with genuine reading and arithmetic practice",()=>{
  expect(kidsCatalogue).toHaveLength(60);
  expect(new Set(kidsCatalogue.map(l=>l.id)).size).toBe(60);
  expect(allKidsLessons.flatMap(l=>l.activities).length).toBeGreaterThan(500);
  for(const lesson of allKidsLessons){
   expect(lesson.activities.length).toBeGreaterThanOrEqual(7);
   for(const a of lesson.activities){
    expect(a.prompt).toBeTruthy();expect(a.hint).toBeTruthy();
    expect(a.choices[a.answer]).toBeDefined();expect(new Set(a.choices).size).toBe(a.choices.length);
   }
  }
  expect(kidsLesson("reading-31")).toBeUndefined();
  expect(kidsLesson("constructor")).toBeUndefined();
  expect(allKidsLessons.find(l=>l.id==="reading-30")!.activities.some(a=>a.independent&&a.visual.includes("."))).toBe(true);
  expect(allKidsLessons.find(l=>l.id==="maths-30")!.activities.filter(a=>a.visual.includes("×")).length).toBe(4);
  expect(allKidsLessons.filter(l=>l.track==="reading").flatMap(l=>l.activities).some(a=>/barks|quack\?|rhymes with/i.test(a.prompt))).toBe(false);
 });
 it("introduces sounds before independent decoding and checks operation results",()=>{
  const known=new Set<string>();
  for(const lesson of allKidsLessons.filter(l=>l.track==="reading")){
   for(const a of lesson.activities){
    if(a.oral&&a.prompt==="Look at the letter. Say its sound.") known.add(a.visual);
    if(a.tiles)for(const tile of a.tiles)expect(known.has(tile),lesson.id+" "+a.visual+" "+tile).toBe(true);
    if(a.oral&&a.prompt==="Read aloud.")for(const word of a.visual.toLowerCase().match(/[a-z]+/g)??[]){
     if(word==="a"||word==="has")continue; // explicitly modelled exception words
     for(const tile of word.match(/ck|qu|sh|ch|th|ng|[a-z]/g)??[])expect(known.has(tile),lesson.id+" "+word+" "+tile).toBe(true);
    }
   }
  }
  for(const lesson of allKidsLessons.filter(l=>l.track==="maths")){
   for(const a of lesson.activities){
    const m=a.visual.match(/^(\d+) ([+−×]) (\d+) = \?$/);
    if(m){const left=Number(m[1]),right=Number(m[3]),result=m[2]==="+"?left+right:m[2]==="−"?left-right:left*right;expect(Number(a.choices[a.answer]),lesson.id+" "+a.visual).toBe(result);}
    if(a.groups&&a.visual.includes("groups of"))expect(Number(a.choices[a.answer])).toBe(a.groups.reduce((x,y)=>x+y,0));
   }
  }
 });
 it("gates production entry independently and only enables free demo on the preview branch",()=>{
  expect(kidsEnabled({})).toBe(false);
  expect(kidsEnabled({FOUNTAIN_KIDS_ENABLED:"true"})).toBe(true);
  expect(kidsPreview({VERCEL_ENV:"production",VERCEL_GIT_COMMIT_REF:"preview/fountain-kids-mvp"})).toBe(false);
  expect(kidsPreview({VERCEL_ENV:"preview",VERCEL_GIT_COMMIT_REF:"preview/fountain-kids-mvp"})).toBe(true);
  expect(kidsPreview({VERCEL_ENV:"preview",VERCEL_GIT_COMMIT_REF:"preview/fountain-kids-voice-integration"})).toBe(true);
  expect(kidsPreview({VERCEL_ENV:"production",VERCEL_GIT_COMMIT_REF:"preview/fountain-kids-voice-integration"})).toBe(false);
  vi.stubEnv("FOUNTAIN_KIDS_ENABLED","true");
  try{expect(renderToStaticMarkup(<GlobalHome mode="live"/>)).toContain("/global?learn=kids")}finally{vi.unstubAllEnvs();}
 });
 it("isolates lesson content from trackers, microphone, persistent storage and network requests",async()=>{
  const response=kidsPlayDocument("maths-1");
  expect(response.headers.get("Content-Security-Policy")).toContain("connect-src 'none'");
  expect(response.headers.get("Content-Security-Policy")).toContain("media-src data:");
  expect(response.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
  expect(response.headers.get("Permissions-Policy")).toContain("microphone=()");
  expect(response.headers.get("Cache-Control")).toContain("no-store");
  const html=await response.text();
  expect(html).toContain("Count object");expect(html).toContain("localService");
  expect(html).not.toMatch(/facebook\.net|googletagmanager|clarity\.ms|localStorage|getUserMedia|\/global\?learn=credits|<form/);
  expect(html).toContain("sessionStorage");
  expect(html).not.toMatch(/fetch\(|XMLHttpRequest|WebSocket/);
  expect(kidsPlayDocument("invalid").status).toBe(404);
  const demo=await kidsDemoDocument().text();
  expect(demo).toContain("Learn to Read");expect(demo).toContain("Maths Confidence");
 });
 it("selects only original static inline clips for the current lesson, and distinguishes phonemes from words",()=>{
  const l=getKidsContent("reading-1")!;
  const sample="data:audio/mpeg;base64,AAAA";
  const source={"sound|m":sample,"text|moon":sample,"text|Look at the letter. Say its sound.":sample,"sound|z":sample,"text|Sam":"https://example.org/audio.mp3"};
  const audio=kidsLessonAudio(l,source);
  expect(audio).toEqual({"sound|m":sample,"text|moon":sample,"text|Look at the letter. Say its sound.":sample});
  expect(l.activities.find(a=>a.phoneme==="m")).toBeDefined();
  expect(l.activities.find(a=>a.listenSound==="m")?.answer).toBeDefined();
 });
 it("provides saved GPT audio for all thirty days of both learning tracks",()=>{
  for(const lesson of allKidsLessons){
   const clips=kidsLessonAudio(lesson);
   expect(clips["text|"+lesson.intro],lesson.id+" introduction").toMatch(/^data:audio\/mpeg;base64,/);
   for(const a of lesson.activities){
    const key="text|"+(a.listenSound?soundChoicePrompt:a.spoken||a.prompt);
    expect(clips[key],lesson.id+" instruction "+key).toMatch(/^data:audio\/mpeg;base64,/);
    if(a.model)expect(clips["text|"+a.model],lesson.id+" model "+a.model).toBeTruthy();
    for(const sound of [a.phoneme,a.listenSound,...(a.tiles??[])].filter(Boolean)){
     expect(clips["sound|"+sound],lesson.id+" sound "+sound).toBeTruthy();
    }
   }
  }
 });
 it("reserves and settles a single credit transaction with a unique account entitlement",()=>{
  const sql=readFileSync("docs/ai-tutor/fountain-kids-mvp.sql","utf8");
  expect(sql).toContain("primary key(user_id,environment,lesson_id)");
  expect(sql).toContain("pg_advisory_xact_lock(617231");
  expect(sql.indexOf("already_unlocked")).toBeLessThan(sql.indexOf("fountain_global_reserve_credit"));
  expect(sql).toContain("fountain_global_settle_credit");
  expect(sql).toContain("gateway_cost_usd=0");
  expect(sql).toContain("enable row level security");
  expect(sql).toContain("revoke all on function");
  const expanded=readFileSync("docs/ai-tutor/fountain-kids-30-day.sql","utf8");
  expect(expanded.match(/\[12\]\[0-9\]\|30/g)).toHaveLength(2);
  expect(expanded).toContain("already_unlocked");
  expect(expanded).toContain("security invoker");
 });
});

describe("interactive lesson runtime",()=>{
 it("executes the learning script, counts, corrects a wrong answer, completes and restarts",async()=>{
  const {runInNewContext}=await import("node:vm");
  class El{
   textContent="";className="";disabled=false;type="";style:Record<string,string>={};attributes:Record<string,string>={};children:El[]=[];handlers:Record<string,()=>void>={};
   classList={add:(v:string)=>{this.className+=" "+v;},remove:(v:string)=>{this.className=this.className.split(" ").filter(x=>x!==v).join(" ");}};
   setAttribute(k:string,v:string){this.attributes[k]=v;}getAttribute(k:string){return this.attributes[k];}removeAttribute(k:string){delete this.attributes[k];}
   addEventListener(k:string,h:()=>void){this.handlers[k]=h;}click(){if(!this.disabled)this.handlers.click?.();}
   replaceChildren(){this.children=[];this.textContent="";}append(v:El){this.children.push(v);}querySelectorAll(){return this.children;}focus(){}
  }
  for(const lesson of allKidsLessons){
   const html=await kidsPlayDocument(lesson.id,true).text();
   const script=html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)?.[1];
   expect(script).toBeTruthy();
   const bank=kidsLessonAudio(lesson);
   const played:string[]=[];class MockAudio{src="";onended:(()=>void)|null=null;onerror:(()=>void)|null=null;pause(){}play(){played.push(this.src);return Promise.resolve();}}
   const elements=new Map<string,El>();const get=(id:string)=>{if(!elements.has(id))elements.set(id,new El());return elements.get(id)!;};
   const storage=new Map<string,string>();
   const reload=()=>{elements.clear();runInNewContext(script!,{Audio:MockAudio,document:{getElementById:get,createElement:()=>new El(),querySelector:()=>get("progress")},window:{addEventListener:()=>{}},sessionStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v)}});};
   reload();
   lesson.activities.forEach((a,j)=>{
    const recordedSoundChoice=!!a.listenSound&&!!bank["sound|"+a.listenSound]&&!!bank["text|"+soundChoicePrompt];
    expect(get("question").textContent).toBe(recordedSoundChoice?soundChoicePrompt:a.prompt);
    if(a.phoneme&&!a.independent&&bank["sound|"+a.phoneme]){
      get("phoneme").click();expect(played.at(-1)).toBe(bank["sound|"+a.phoneme]);
    }
    if(a.phoneme&&a.independent){const before=played.length;get("phoneme").click();expect(played.length).toBe(before);}
    if(recordedSoundChoice){get("phoneme").click();expect(played.at(-1)).toBe(bank["sound|"+a.listenSound]);}
    if(a.count&&a.visual){get("visual").children[0].click();expect(get("feedback").textContent).toContain("Counted 1");}
    if(j===0){get("options").children.find((_,i)=>i!==a.answer)!.click();expect(get("feedback").textContent).toContain(a.oral?"Let’s practise again.":"Good try!");}
    get("options").children[a.answer].click();
    expect(get("feedback").textContent).toContain("Great work!");
    get("next").click();
    if(j===1){ // Revisit completed work and reopen exactly where the child left off.
      const step=get("step").textContent;
      reload();expect(get("step").textContent).toBe(step);
      get("previous").click();expect(get("step").textContent).toContain("Activity 2 of");
      expect(get("options").children.every(b=>b.disabled)).toBe(true);
      get("next").click();expect(get("step").textContent).toBe(step);
    }
   });
   const choices=lesson.activities.filter(a=>!a.oral).length,oral=lesson.activities.length-choices;
   if(choices)expect(get("score").textContent).toContain("First-try choice activities: "+(choices-(lesson.activities[0].oral?0:1))+" of "+choices+".");
   if(oral)expect(get("score").textContent).toContain("Speaking and reading practice: "+oral+" completed");
   if(oral)expect(get("score").textContent).not.toContain("Grown-up confirmed");
   reload();expect(get("score").textContent).toContain(oral?"Speaking and reading practice":"First-try choice activities");
   get("repeat").click();
   expect(get("question").textContent).toBe(lesson.activities[0].prompt);
  }
 });
});
