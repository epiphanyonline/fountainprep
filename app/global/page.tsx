import "./pilot.css";
import ProgressProvider,{AccountProgressPanel} from "./ProgressProvider";
import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {globalPilotEnabled,globalLiveEnabled} from "@/features/ai-tutor/globalPolicy";
import {globalPageUser} from "./access";
import PilotSession from "./PilotSession";
import AcademicStudy from "@/features/ai-tutor/AcademicStudy";
import UnifiedTutorWorkspace from "@/features/ai-tutor/UnifiedTutorWorkspace";
import InterviewCentre from "./InterviewCentre";
import ExamPreparationCentre from "./ExamPreparationCentre";
import {validExam} from "./exam/catalogue";
import {getLanguageCurriculum,hasLanguageCurriculum} from "@/app/data/fountaintalk";
import {spanishCurriculum} from "@/app/data/fountaintalk/spanish";
import {expandFoundation} from "@/app/data/fountaintalk/shared/foundationExpansion";
import {LANGUAGES,learningEntryContext,parseLearningContext} from "@/features/ai-tutor/learningContext";
import {expandedLanguageLessons} from "./languageExpansion";
import type {LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import GlobalHome from "./GlobalHome";
import GlobalLanguageCentre from "./GlobalLanguageCentre";
import FinancialLiteracyCentre from "./FinancialLiteracyCentre";
import FinanceQuestionPage from "./FinanceQuestionPage";
import LiveTutorCentre from "./LiveTutorCentre";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Fountain Prep Global · Private pilot",robots:{index:false,follow:false}};
function lessonBank(){
  return Object.fromEntries(LANGUAGES.map(language=>{
    const curriculum=language==="spanish"?spanishCurriculum:hasLanguageCurriculum(language)?getLanguageCurriculum(language):undefined;
    const foundation=curriculum?.courses.find(item=>item.level==="foundation");
    const course=foundation&&foundation.units.length===1?expandFoundation(foundation):foundation;
    const lessons:LanguageLesson[]=course?.units.flatMap(unit=>unit.lessons.map(lesson=>({
      id:lesson.id,unit:unit.title,unitId:unit.id,title:lesson.title,objective:lesson.objective,
      practice:(()=>{const step=lesson.steps.find(item=>item.type==="roleplay"&&item.expectedPhrase)??lesson.steps.find(item=>item.type==="review"&&item.expectedPhrase);return step?.expectedPhrase?{prompt:step.teacherPrompt,example:step.expectedPhrase,acceptedAnswers:[...(step.acceptedAnswers??[]),...(step.expectedAnswers??[])]}:undefined;})(),
      phrases:lesson.vocabulary.map(({source,target,pronunciation,pronunciationTip,nativeAudioUrl})=>({source,target,pronunciation,pronunciationTip,nativeAudioUrl}))
    })))??[];
    return [language,[...lessons,...expandedLanguageLessons(language)]];
  }));
}
export default async function GlobalPage({searchParams}:{searchParams:Promise<{learn?:string;language?:string;role?:string;track?:string;subject?:string;stage?:string;board?:string;topic?:string;level?:string;goal?:string}>}){
  if(!globalPilotEnabled(process.env))notFound();
  const user=await globalPageUser();
  if(!user)return <main className="mx-auto max-w-xl px-6 py-20"><h1 className="text-3xl font-bold text-violet-950">Fountain Prep Global</h1><p className="my-5 text-slate-600">Private pilot. Access is limited to the authorised Fountain Prep administrator. Sign in with your usual account to continue.</p><PilotSession/></main>;
  const {learn,language,track,subject,stage,board,topic,level,goal}=await searchParams;
  const header=<><div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2"><Link href="/global" className="text-sm font-semibold text-violet-900">Fountain Prep Global</Link><PilotSession active/></div><AccountProgressPanel/></>;
  const wrap=(content:React.ReactNode)=><ProgressProvider><div className="global-learning">{content}</div></ProgressProvider>;
  if(learn==="academic")return wrap(<>{header}<AcademicStudy globalPilot liveEnabled={globalLiveEnabled(process.env)}/></>);
  if(learn==="interview" || learn==="professional")return wrap(<>{header}<InterviewCentre liveEnabled={globalLiveEnabled(process.env)}/></>);
  if(learn==="exam"||learn==="general"&&validExam(board)||learn==="exam-tutor"){
    const legacyBoard=track==="ielts-reading"?"ielts-academic":"jamb",legacySubject=track==="ielts-reading"?"reading":track==="jamb-english"?"english":"mathematics";
    const selectedBoard=validExam(board)?board:learn==="exam-tutor"?legacyBoard:undefined;
    const selectedSubject=learn==="exam-tutor"?legacySubject:selectedBoard?.startsWith("ielts")&&subject==="english"?"reading":subject;
    return wrap(<>{header}<ExamPreparationCentre key={String(selectedBoard)+":"+String(selectedSubject)+":"+learn} initialBoard={selectedBoard} initialSubject={selectedSubject} initialView={learn==="general"||learn==="exam-tutor"?"coach":undefined} initialTopic={topic} liveEnabled={globalLiveEnabled(process.env)}/></>);
  }
  if(learn==="human")return wrap(<>{header}<LiveTutorCentre/></>);
  if(learn==="finance")return wrap(<>{header}<FinancialLiteracyCentre liveEnabled={globalLiveEnabled(process.env)}/></>);
  if(learn==="language")return wrap(<>{header}<GlobalLanguageCentre key={String(language??"")+":"+String(goal??"")} language={language} goal={goal&&["conversation","travel","family","business","education","heritage"].includes(goal)?goal:undefined} lessons={lessonBank()} liveEnabled={globalLiveEnabled(process.env)}/></>);
  if(learn==="finance-tutor")return wrap(<>{header}<FinanceQuestionPage key={typeof topic==="string"?topic:""} liveEnabled={globalLiveEnabled(process.env)} topic={typeof topic==="string"?topic.replace(/[\x00-\x1f]/g," ").trim().slice(0,140):undefined}/></>);
  if(learn&&["general","exam-tutor","language","homework","career-skills","finance-tutor"].includes(learn)){
    const context=(learn==="language"?parseLearningContext({kind:"language",language,level:"foundation"}):learn==="exam-tutor"?parseLearningContext({kind:"exam",track}):learn==="general"||learn==="homework"?parseLearningContext({kind:learn,subject}):null)??learningEntryContext(learn==="exam-tutor"?"exam":learn==="career-skills"?"professional":learn==="finance-tutor"?"finance":learn);
    const studyStage=stage&&["primary","secondary","university"].includes(stage)?stage:undefined;
    const boardLabel=board&&({jamb:"JAMB UTME",waec:"WAEC WASSCE",neco:"NECO SSCE","ielts-academic":"IELTS Academic","ielts-general":"IELTS General Training"} as Record<string,string>)[board];
    const selectedTopic=typeof topic==="string"?topic.replace(/[\x00-\x1f]/g," ").trim().slice(0,140):"";
    const goalLabel=goal&&["conversation","travel","family","business","education","heritage"].includes(goal)?goal:undefined;
    const initialTopic=learn==="finance-tutor"&&selectedTopic
     ?"Explain "+selectedTopic+" with a practical example."
     :learn==="general"&&(studyStage||boardLabel||selectedTopic)
     ?"Help me learn "+(selectedTopic||subject||"this subject")+(boardLabel||studyStage?" for "+(boardLabel??studyStage):"")+". Teach step by step with a worked example and check my understanding. Do not claim verified syllabus coverage."
     :learn==="language"&&goalLabel?"Let’s practise "+goalLabel+" conversation.":undefined;
    return wrap(<>{header}{learn==="finance-tutor"&&<div className="mx-auto max-w-4xl px-5 pb-3"><Link className="font-semibold text-violet-800 underline" href="/financial-education">Open existing Financial Education Academy ↗</Link><p className="text-sm text-slate-600">Existing access and payment rules still apply; do not make live payments during testing.</p></div>}<UnifiedTutorWorkspace key={learn+":"+String(track??"")+":"+String(language??"")+":"+String(subject??"")+":"+String(stage??"")+":"+String(board??"")+":"+selectedTopic+":"+String(level??"")+":"+String(goal??"")} globalPilot initialTopic={initialTopic} initialContext={context} languageLessons={lessonBank()} liveEnabled={globalLiveEnabled(process.env)}/></>);
  }
  return wrap(<>{header}<GlobalHome/></>);
}
