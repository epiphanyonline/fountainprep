import {getLanguageCurriculum,hasLanguageCurriculum} from "@/app/data/fountaintalk";
import {spanishCurriculum} from "@/app/data/fountaintalk/spanish";
import {expandFoundation} from "@/app/data/fountaintalk/shared/foundationExpansion";
import {LANGUAGES} from "@/features/ai-tutor/learningContext";
import {expandedLanguageLessons} from "./languageExpansion";
import type {LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import {referenceCandidate} from "./spitchReference";
export function lessonBank(readyIds:ReadonlySet<string>=new Set()):Record<string,LanguageLesson[]>{
  return Object.fromEntries(LANGUAGES.map(language=>{
    const curriculum=language==="spanish"?spanishCurriculum:hasLanguageCurriculum(language)?getLanguageCurriculum(language):undefined;
    const foundation=curriculum?.courses.find(item=>item.level==="foundation");
    const course=foundation&&foundation.units.length===1?expandFoundation(foundation):foundation;
    const lessons:LanguageLesson[]=course?.units.flatMap(unit=>unit.lessons.map(lesson=>({
      id:lesson.id,unit:unit.title,unitId:unit.id,title:lesson.title,objective:lesson.objective,
      practice:(()=>{const step=lesson.steps.find(item=>item.type==="roleplay"&&item.expectedPhrase)??lesson.steps.find(item=>item.type==="review"&&item.expectedPhrase);return step?.expectedPhrase?{prompt:step.teacherPrompt,example:step.expectedPhrase,acceptedAnswers:[...(step.acceptedAnswers??[]),...(step.expectedAnswers??[])]}:undefined;})(),
      phrases:lesson.vocabulary.map(({source,target,pronunciation,pronunciationTip,nativeAudioUrl,slowAudioUrl})=>({source,target,pronunciation,pronunciationTip,nativeAudioUrl,slowAudioUrl}))
    })))??[];
    return [language,[...lessons,...expandedLanguageLessons(language)].map(lesson=>({...lesson,phrases:lesson.phrases.map(phrase=>{
      const shipped=language==="spanish"&&phrase.target.normalize("NFC").trim()==="Hola"?"/audio/ayo/spanish-greeting.mp3":language==="mandarin"&&phrase.target.normalize("NFC").trim()==="你好"?"/audio/ayo/mandarin-greeting.mp3":undefined;
      if(phrase.nativeAudioUrl||shipped)return {...phrase,nativeAudioUrl:phrase.nativeAudioUrl??shipped};
      const candidate=referenceCandidate(language,phrase.target);
      if(!candidate)return phrase;
      return {...phrase,referenceId:candidate.id,nativeAudioUrl:readyIds.has(candidate.id)?"/global/api/reference-audio?id="+candidate.id:undefined};
    })}))];
  }));
}

/** Only fixed, authored course phrases are eligible for trial generation. */
export function findReferenceCandidate(id:string){
  if(!/^[a-f0-9]{64}$/.test(id))return undefined;
  for(const [language,lessons] of Object.entries(lessonBank()))for(const lesson of lessons)for(const phrase of lesson.phrases){
    if(phrase.referenceId===id)return referenceCandidate(language,phrase.target);
  }
}
