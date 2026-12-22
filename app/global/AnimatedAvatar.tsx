"use client";
import {useEffect,useState} from "react";
import styles from "./AnimatedAvatar.module.css";

/** Original, lightweight illustrated presenter; speech-state animation, not phoneme lip sync. */
export default function AnimatedAvatar({thinking=false,speaking:externalSpeaking,size=96}:{thinking?:boolean;speaking?:boolean;size?:number}){
 const [playing,setPlaying]=useState(false);
 useEffect(()=>{
  if(externalSpeaking!==undefined||!("speechSynthesis" in window))return;
  const update=()=>setPlaying(window.speechSynthesis.speaking&&!window.speechSynthesis.paused);
  update();const interval=window.setInterval(update,100);return()=>window.clearInterval(interval);
 },[externalSpeaking]);
 const speaking=externalSpeaking??playing;
 return <div role="img" aria-label={speaking?"Animated tutor speaking":thinking?"Animated tutor preparing a reply":"Animated tutor"} className={styles.frame} style={{width:size,height:size}}>
  <div className={styles.figure}><div className={styles.shoulders}/><div className={styles.shirt}/><div className={styles.neck}/><div className={styles.earLeft}/><div className={styles.earRight}/><div className={styles.face}><div className={styles.hair}/><div className={styles.browLeft}/><div className={styles.browRight}/><div className={styles.eyeLeft}/><div className={styles.eyeRight}/><div className={styles.nose}/><div className={speaking?styles.speakingMouth:styles.mouth}/></div></div>
  <span className={speaking?styles.active:thinking?styles.thinking:styles.idle}/>
 </div>;
}
