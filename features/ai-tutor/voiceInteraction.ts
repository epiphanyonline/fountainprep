"use client";
/** Coordinate learner-initiated voice actions across the learning workspace. */
const EVENT="fountainprep:voice-action";
export function takeVoiceFocus(owner:object){
 if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENT,{detail:owner}));
}
export function onVoiceFocus(owner:object,stop:()=>void){
 const listener=(event:Event)=>{if((event as CustomEvent).detail!==owner)stop();};
 window.addEventListener(EVENT,listener);
 return ()=>window.removeEventListener(EVENT,listener);
}
let browserVoiceApproved=false;
/** Different from the speech provider used for paid AI audio; no service keys or credit use. */
export function approveBrowserVoice(){
 if(browserVoiceApproved)return true;
 browserVoiceApproved=window.confirm("Use your browser’s speech voice? Your browser may process the displayed text online. This uses no Fountain Prep credits.");
 return browserVoiceApproved;
}
