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
import {getLanguageCurriculum,hasLanguageCurriculum} from "@/app/data/fountaintalk";
import {spanishCurriculum} from "@/app/data/fountaintalk/spanish";
import {expandFoundation} from "@/app/data/fountaintalk/shared/foundationExpansion";
import {LANGUAGES,learningEntryContext,parseLearningContext} from "@/features/ai-tutor/learningContext";
import type {LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import {GraduationCap, Bot, ChartNoAxesCombined, Languages, BriefcaseBusiness, Video} from "lucide-react";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Fountain Prep Global · Private pilot",robots:{index:false,follow:false}};
const modules=[
  {title:"Academic education",copy:"School and university support, Physics, Maths, English and exam preparation.",href:"/global?learn=academic",Icon:GraduationCap},
  {title:"AYO AI tutor",copy:"Personalised explanations, guided practice and interactive conversations.",href:"/global?learn=general",Icon:Bot},
  {title:"Financial education",copy:"Access the existing Financial Literacy Academy and guided learning.",href:"/global?learn=finance",Icon:ChartNoAxesCombined},
  {title:"Language academy",copy:"Six languages, structured foundations and conversation practice.",href:"/global?learn=language",Icon:Languages},
  {title:"Professional education",copy:"Practise realistic job interviews across 10 professional fields.",href:"/global?learn=professional",Icon:BriefcaseBusiness},
  {title:"Human tutoring",copy:"Find your existing one-to-one tutoring and learner dashboard.",href:"/global?learn=human",Icon:Video},
];
function lessonBank(){
  return Object.fromEntries(LANGUAGES.map(language=>{
    const curriculum=language==="spanish"?spanishCurriculum:hasLanguageCurriculum(language)?getLanguageCurriculum(language):undefined;
    const foundation=curriculum?.courses.find(item=>item.level==="foundation");
    const course=foundation&&foundation.units.length===1&&(language==="spanish"||language==="mandarin")?expandFoundation(foundation):foundation;
    const lessons:LanguageLesson[]=course?.units.flatMap(unit=>unit.lessons.map(lesson=>({
      id:lesson.id,unit:unit.title,unitId:unit.id,title:lesson.title,objective:lesson.objective,
      practice:(()=>{const step=lesson.steps.find(item=>item.type==="roleplay"&&item.expectedPhrase)??lesson.steps.find(item=>item.type==="review"&&item.expectedPhrase);return step?.expectedPhrase?{prompt:step.teacherPrompt,example:step.expectedPhrase,acceptedAnswers:[...(step.acceptedAnswers??[]),...(step.expectedAnswers??[])]}:undefined;})(),
      phrases:lesson.vocabulary.map(({source,target,pronunciation,pronunciationTip,nativeAudioUrl})=>({source,target,pronunciation,pronunciationTip,nativeAudioUrl}))
    })))??[];
    return [language,lessons];
  }));
}
export default async function GlobalPage({searchParams}:{searchParams:Promise<{learn?:string;language?:string;role?:string;track?:string;subject?:string;stage?:string;board?:string}>}){
  if(!globalPilotEnabled(process.env))notFound();
  const user=await globalPageUser();
  if(!user)return <main className="mx-auto max-w-xl px-6 py-20"><h1 className="text-3xl font-bold text-violet-950">Fountain Prep Global</h1><p className="my-5 text-slate-600">Private pilot. Access is limited to the authorised Fountain Prep administrator. Sign in with your usual account to continue.</p><PilotSession/></main>;
  const {learn,language,track,subject,stage,board}=await searchParams;
  const header=<><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4"><Link href="/global" className="font-bold text-violet-900">Fountain Prep Global</Link><PilotSession active/></div><AccountProgressPanel/></>;
  const wrap=(content:React.ReactNode)=><ProgressProvider>{content}</ProgressProvider>;
  if(learn==="academic")return wrap(<>{header}<AcademicStudy globalPilot liveEnabled={globalLiveEnabled(process.env)}/></>);
  if(learn==="interview" || learn==="professional")return wrap(<>{header}<InterviewCentre liveEnabled={globalLiveEnabled(process.env)}/></>);
  if(learn==="exam")return wrap(<>{header}<ExamPreparationCentre liveEnabled={globalLiveEnabled(process.env)}/></>);
  if(learn==="human")return wrap(<>{header}<main className="mx-auto max-w-3xl px-6 py-14"><h1 className="text-3xl font-bold">Human tutoring</h1><p className="mt-4">The current Fountain Prep tutor and learner experience remains live. These links open the existing platform, not simulated bookings. Do not create paid bookings while testing.</p><div className="mt-6 flex flex-wrap gap-4"><Link className="rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white" href="/admin">Admin dashboard</Link><Link className="rounded-xl border px-5 py-3" href="/subjects">Browse subjects</Link></div></main></>);
  if(learn&&["general","exam-tutor","language","homework","career-skills","finance"].includes(learn)){
    const context=(learn==="language"?parseLearningContext({kind:"language",language,level:"foundation"}):learn==="exam-tutor"?parseLearningContext({kind:"exam",track}):learn==="general"||learn==="homework"?parseLearningContext({kind:learn,subject}):null)??learningEntryContext(learn==="exam-tutor"?"exam":learn==="career-skills"?"professional":learn);
    const studyStage=stage&&["primary","secondary","university"].includes(stage)?stage:undefined;
    const boardLabel=board&&({jamb:"JAMB UTME",waec:"WAEC WASSCE",neco:"NECO SSCE"} as Record<string,string>)[board];
    const initialTopic=learn==="general"&&(studyStage||boardLabel)?"Help me learn "+(subject??"this subject")+" for "+(boardLabel??studyStage)+". Ask what topic I want to study, then teach and check my understanding. Do not claim verified syllabus coverage.":undefined;
    return wrap(<>{header}{learn==="finance"&&<div className="mx-auto max-w-4xl px-5 pb-3"><Link className="font-semibold text-violet-800 underline" href="/financial-education">Open existing Financial Education Academy ↗</Link><p className="text-sm text-slate-600">Existing access and payment rules still apply; do not make live payments during testing.</p></div>}<UnifiedTutorWorkspace key={learn+":"+String(track??"")+":"+String(language??"")+":"+String(subject??"")+":"+String(stage??"")+":"+String(board??"")} globalPilot initialTopic={initialTopic} initialContext={context} languageLessons={lessonBank()} liveEnabled={globalLiveEnabled(process.env)}/></>);
  }
  return wrap(<><div className="bg-violet-50">{header}</div><main className="mx-auto max-w-6xl px-5 pb-20 pt-8"><section className="rounded-3xl bg-gradient-to-br from-violet-950 via-violet-800 to-purple-600 p-8 text-white sm:p-12"><p className="text-sm font-semibold text-violet-200">Private testing workspace</p><h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">The Learning Partner for Families Around the World.</h1><p className="mt-4 max-w-xl text-violet-100">Learning support for school, examinations, careers, languages and financial education.</p></section><div className="mt-5 grid gap-3 sm:grid-cols-2"><Link href="/global?learn=exam" className="rounded-xl border border-violet-200 bg-violet-50 p-4 font-bold text-violet-900">Exam Preparation Centre →</Link><Link href="/global?learn=professional" className="rounded-xl border border-violet-200 bg-violet-50 p-4 font-bold text-violet-900">Job Interview Preparation →</Link></div><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{modules.map(({title,copy,href,Icon})=><Link key={title} href={href} className="group rounded-2xl border border-violet-100 bg-white p-6 shadow-sm hover:border-violet-500 hover:shadow-md"><Icon className="h-8 w-8 text-violet-700"/><h2 className="mt-5 text-xl font-bold text-slate-900">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p><p className="mt-4 font-semibold text-violet-700">Explore →</p></Link>)}</div><p className="mt-6 text-sm text-slate-600">Starter courses and private test exercises only. No new subscriptions or live payment flows are enabled here. AI use is limited and may generate provider costs within the existing cap.</p></main></>);
}
