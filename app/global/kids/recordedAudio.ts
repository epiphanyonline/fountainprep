import bank0 from "./audioBank-00.json";
import bank1 from "./audioBank-01.json";
import bank2 from "./audioBank-02.json";
import bank3 from "./audioBank-03.json";
import bank4 from "./audioBank-04.json";
import bank5 from "./audioBank-05.json";
import bank6 from "./audioBank-06.json";
import bank7 from "./audioBank-07.json";
import bank8 from "./audioBank-08.json";
import bank9 from "./audioBank-09.json";
import bank10 from "./audioBank-10.json";
import bank11 from "./audioBank-11.json";
import bank12 from "./audioBank-12.json";
import bank13 from "./audioBank-13.json";
import bank14 from "./audioBank-14.json";
import bank15 from "./audioBank-15.json";
import bank16 from "./audioBank-16.json";
import bank17 from "./audioBank-17.json";
import bank18 from "./audioBank-18.json";
import bank19 from "./audioBank-19.json";
import bank20 from "./audioBank-20.json";
import bank21 from "./audioBank-21.json";
import bank22 from "./audioBank-22.json";
import bank23 from "./audioBank-23.json";
import bank24 from "./audioBank-24.json";
import {getKidsContent} from "./lessons";
type ClipBank=Record<string,string>;
const recorded:ClipBank={...bank0,...bank1,...bank2,...bank3,...bank4,...bank5,...bank6,...bank7,...bank8,...bank9,...bank10,...bank11,...bank12,...bank13,...bank14,...bank15,...bank16,...bank17,...bank18,...bank19,...bank20,...bank21,...bank22,...bank23,...bank24};
export const textClip=(text:string)=>"text|"+text;
export const soundClip=(sound:string)=>"sound|"+sound;
export const soundChoicePrompt="Listen to the sound. Tap its letter or letters.";
export function kidsLessonAudio(lesson:NonNullable<ReturnType<typeof getKidsContent>>,source:ClipBank=recorded){
 const keys=new Set<string>([textClip(lesson.intro),textClip(soundChoicePrompt)]);
 for(const a of lesson.activities){
  keys.add(textClip(a.spoken||a.prompt));keys.add(textClip(a.prompt));
  if(a.model)keys.add(textClip(a.model));
  if(a.phoneme)keys.add(soundClip(a.phoneme));
  if(a.listenSound)keys.add(soundClip(a.listenSound));
  for(const tile of a.tiles??[])keys.add(soundClip(tile));
 }
 // Only statically prepared audio from this lesson; no service calls or child data.
 return Object.fromEntries([...keys].filter(k=>Object.hasOwn(source,k)&&/^data:audio\/(mpeg|wav);base64,[A-Za-z0-9+/=]+$/.test(source[k])).map(k=>[k,source[k]]));
}
