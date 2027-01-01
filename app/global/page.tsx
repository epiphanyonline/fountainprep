import "./pilot.css";
import ProgressProvider,{AccountProgressPanel} from "./ProgressProvider";
import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {globalPortalEnabled,globalPortalLiveEnabled,globalAudioEnabled,globalWalletMode} from "@/features/ai-tutor/globalPolicy";
import {globalPageUser} from "./access";
import PilotSession from "./PilotSession";
import AcademicStudy from "@/features/ai-tutor/AcademicStudy";
import UnifiedTutorWorkspace from "@/features/ai-tutor/UnifiedTutorWorkspace";
import InterviewCentre from "./InterviewCentre";
import ExamPreparationCentre from "./ExamPreparationCentre";
import {validExam,examName} from "./exam/catalogue";
import {learningEntryContext,parseLearningContext} from "@/features/ai-tutor/learningContext";
import {protectedLanguageBank,readLanguageBank,readLanguageEntitlements} from "./languageEntitlements";
import {referencePreparationEnabled} from "./spitchReference";
import CreditWallet from "./CreditWallet";
import CreditAccessProvider,{CreditBalanceLink,CreditGateNotice} from "./CreditAccessProvider";
import LearningAccess from "./LearningAccess";
import {acknowledged} from "./launchSafeguards";
import GlobalHome from "./GlobalHome";
import GlobalLanguageCentre from "./GlobalLanguageCentre";
import FinancialLiteracyCentre from "./FinancialLiteracyCentre";
import FinanceQuestionPage from "./FinanceQuestionPage";
import LiveTutorCentre from "./LiveTutorCentre";
import KidsParentPortal from "./kids/KidsParentPortal";
import {kidsEnabled} from "./kids/catalogue";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Fountain Prep Global",robots:{index:false,follow:false}};
export default async function GlobalPage({searchParams}:{searchParams:Promise<{learn?:string;language?:string;role?:string;track?:string;subject?:string;stage?:string;board?:string;topic?:string;level?:string;goal?:string;session_id?:string;cancelled?:string;country?:string;kidsStatus?:string}>}){
  if(!globalPortalEnabled(process.env))notFound();
  const mode=globalWalletMode(process.env),preview=mode==="test";
  const params=await searchParams;
  const {learn,language,track,subject,stage,board,topic,level,goal,session_id,cancelled}=params;
  const returnParams=new URLSearchParams();
  for(const [key,value] of Object.entries(params))if(typeof value==="string"&&value.length<=300)returnParams.set(key,value);
  const returnTo="/global"+(returnParams.size?"?"+returnParams.toString():"");
  if(mode&&learn==="human")return <LiveTutorCentre release/>;
  if(mode&&!learn)return <GlobalHome mode={mode} aiAvailable={preview||globalPortalLiveEnabled(process.env)}/>;
  const user=await globalPageUser();
  if(learn==="kids"&&(!mode||!kidsEnabled(process.env)))notFound();
  if(!user)return <main className="mx-auto max-w-xl px-5 py-16"><h1 className="text-2xl font-bold text-violet-950">{mode?"Continue your learning journey":"Fountain Prep Global"}</h1><p className="my-4 text-sm text-slate-600">{preview?"Private preview for authorised administrators.":mode?learn==="kids"?"Create a parent or guardian account to help your child learn to read and build maths confidence. Already registered? Sign in.":"Create a free account or sign in to access your chosen learning centre. Verify your email to get started.":"Private pilot. Access is limited to the authorised Fountain Prep administrator."}</p><PilotSession release={!!mode} preview={preview} returnTo={returnTo}/></main>;
  if(mode&&!await acknowledged(user,mode))return <LearningAccess preview={preview}/>;
  if(learn==="kids"&&mode)return <KidsParentPortal user={user} mode={mode} status={params.kidsStatus}/>;
  const header=<><div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2"><Link href="/global" className="text-sm font-semibold text-violet-900">Fountain Prep Global</Link>{mode?<CreditBalanceLink/>:<PilotSession active/>}</div>{mode&&<CreditGateNotice header/>}<AccountProgressPanel/></>;
  const wrap=(content:React.ReactNode)=><ProgressProvider><div className="global-learning">{learn==="credits"?content:<CreditAccessProvider>{content}</CreditAccessProvider>}</div></ProgressProvider>;
  if(learn==="credits"&&mode)return wrap(<><CreditWallet sessionId={typeof session_id==="string"?session_id:undefined} cancelled={cancelled==="1"} preview={preview}/></>);
  if(learn==="academic")return wrap(<>{header}<AcademicStudy globalPilot liveEnabled={globalPortalLiveEnabled(process.env)}/></>);
  if(learn==="interview" || learn==="professional")return wrap(<>{header}<InterviewCentre liveEnabled={globalPortalLiveEnabled(process.env)}/></>);
  if(learn==="exam"||learn==="general"&&validExam(board)||learn==="exam-tutor"){
    const legacyBoard=track==="ielts-reading"?"ielts-academic":"jamb",legacySubject=track==="ielts-reading"?"reading":track==="jamb-english"?"english":"mathematics";
    const selectedBoard=validExam(board)?board:learn==="exam-tutor"?legacyBoard:undefined;
    const selectedSubject=learn==="exam-tutor"?legacySubject:selectedBoard?.startsWith("ielts")&&subject==="english"?"reading":subject;
    return wrap(<>{header}<ExamPreparationCentre key={String(selectedBoard)+":"+String(selectedSubject)+":"+learn} initialCountry={params.country} initialBoard={selectedBoard} initialSubject={selectedSubject} initialView={learn==="general"||learn==="exam-tutor"?"coach":undefined} initialTopic={topic} liveEnabled={globalPortalLiveEnabled(process.env)}/></>);
  }
  if(learn==="human")return wrap(<>{header}<LiveTutorCentre/></>);
  if(learn==="finance")return wrap(<>{header}<FinancialLiteracyCentre liveEnabled={globalPortalLiveEnabled(process.env)}/></>);
  if(learn==="language"){
    const bank=await readLanguageBank(user.db);
    const access=mode?await readLanguageEntitlements(user.db,user.id,mode):{verified:false,ids:new Set<string>()};
    return wrap(<>{header}<GlobalLanguageCentre key={String(language??"")+":"+String(goal??"")} language={language} goal={goal&&["conversation","travel","family","business","education","heritage"].includes(goal)?goal:undefined} lessons={protectedLanguageBank(bank,access.ids)} unlockEnabled={!!mode&&access.verified&&globalPortalLiveEnabled(process.env)} speechPreparationEnabled={user.admin&&referencePreparationEnabled(process.env)} audioEnabled={globalAudioEnabled(process.env)} liveEnabled={globalPortalLiveEnabled(process.env)}/></>);
  }
  if(learn==="finance-tutor")return wrap(<>{header}<FinanceQuestionPage key={typeof topic==="string"?topic:""} liveEnabled={globalPortalLiveEnabled(process.env)} topic={typeof topic==="string"?topic.replace(/[\x00-\x1f]/g," ").trim().slice(0,140):undefined}/></>);
  if(learn&&["general","exam-tutor","language","homework","career-skills","finance-tutor"].includes(learn)){
    const context=(learn==="language"?parseLearningContext({kind:"language",language,level:"foundation"}):learn==="exam-tutor"?parseLearningContext({kind:"exam",track}):learn==="general"||learn==="homework"?parseLearningContext({kind:learn,subject}):null)??learningEntryContext(learn==="exam-tutor"?"exam":learn==="career-skills"?"professional":learn==="finance-tutor"?"finance":learn);
    const studyStage=stage&&["primary","secondary","university"].includes(stage)?stage:undefined;
    const boardLabel=validExam(board)?examName(board):undefined;
    const selectedTopic=typeof topic==="string"?topic.replace(/[\x00-\x1f]/g," ").trim().slice(0,140):"";
    const goalLabel=goal&&["conversation","travel","family","business","education","heritage"].includes(goal)?goal:undefined;
    const initialTopic=learn==="finance-tutor"&&selectedTopic
     ?"Explain "+selectedTopic+" with a practical example."
     :learn==="general"&&(studyStage||boardLabel||selectedTopic)
     ?"Help me learn "+(selectedTopic||subject||"this subject")+(boardLabel||studyStage?" for "+(boardLabel??studyStage):"")+". Teach step by step with a worked example and check my understanding. Do not claim verified syllabus coverage."
     :learn==="language"&&goalLabel?"Let’s practise "+goalLabel+" conversation.":undefined;
    return wrap(<>{header}{learn==="finance-tutor"&&<div className="mx-auto max-w-4xl px-5 pb-3"><Link className="font-semibold text-violet-800 underline" href="/financial-education">Open existing Financial Education Academy ↗</Link><p className="text-sm text-slate-600">Existing academy access and payment rules still apply.</p></div>}<UnifiedTutorWorkspace key={learn+":"+String(track??"")+":"+String(language??"")+":"+String(subject??"")+":"+String(stage??"")+":"+String(board??"")+":"+selectedTopic+":"+String(level??"")+":"+String(goal??"")} globalPilot initialTopic={initialTopic} initialContext={context} languageLessons={protectedLanguageBank(await readLanguageBank(user.db),mode?(await readLanguageEntitlements(user.db,user.id,mode)).ids:new Set<string>())} liveEnabled={globalPortalLiveEnabled(process.env)}/></>);
  }
  return wrap(<>{header}<GlobalHome mode={mode} aiAvailable={preview||globalPortalLiveEnabled(process.env)}/></>);
}
