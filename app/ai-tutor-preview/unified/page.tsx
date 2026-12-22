import { isUnifiedWorkspacePreview } from "@/features/ai-tutor/previewScope";
import {localMemoryAllowed} from "@/features/ai-tutor/unifiedMemoryPersistence";
import {visionAllowed} from "@/features/ai-tutor/visionAttachment";
import { getLanguageCurriculum, hasLanguageCurriculum } from "@/app/data/fountaintalk";
import { expandFoundation } from "@/app/data/fountaintalk/shared/foundationExpansion";
import { spanishCurriculum } from "@/app/data/fountaintalk/spanish";
import type { LanguageLesson } from "@/features/ai-tutor/LanguageCourse";
import { LANGUAGES, learningEntryContext, parseLearningContext } from "@/features/ai-tutor/learningContext";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import UnifiedTutorWorkspace from "@/features/ai-tutor/UnifiedTutorWorkspace";
import { isUnifiedPreview, unifiedLiveAllowed } from "@/features/ai-tutor/unifiedPreviewBoundary";

import { voicePreviewAllowed } from "@/features/ai-tutor/unifiedVoice";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "AYO — Unified learning workspace preview",
  robots: { index: false, follow: false },
};
export default async function UnifiedTutorPreviewPage({ searchParams }: { searchParams: Promise<{ learn?: string | string[]; language?: string | string[] }> }) {
  const { learn, language } = await searchParams;
  if (learn === "finance") redirect("/financial-education");
  const requestedLanguage = learn === "language"
    ? parseLearningContext({ kind: "language", language, level: "foundation" })
    : null;
  const initialContext = requestedLanguage ?? (typeof learn === "string" ? learningEntryContext(learn) : undefined);
  if (localMemoryAllowed({nodeEnv:process.env.NODE_ENV,vercel:process.env.VERCEL,enabled:process.env.AYO_LOCAL_MEMORY_ENABLED,url:process.env.AYO_LOCAL_SUPABASE_URL})) return <UnifiedTutorWorkspace initialContext={initialContext} localMemoryEnabled />;
  if (!isUnifiedWorkspacePreview(process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF)) notFound();
  const languageLessons = Object.fromEntries(LANGUAGES.map(language => {
    const curriculum = hasLanguageCurriculum(language) ? getLanguageCurriculum(language)
      : language === "spanish" ? spanishCurriculum : undefined;
    const foundation = curriculum?.courses.find(item => item.level === "foundation");
    const course = foundation && foundation.units.length === 1 && (language === "spanish" || language === "mandarin")
      ? expandFoundation(foundation) : foundation;
    const lessons: LanguageLesson[] = course?.units.flatMap(unit => unit.lessons.map(lesson => ({
      id: lesson.id,
      unit: unit.title,
      unitId: unit.id,
      title: lesson.title,
      objective: lesson.objective,
      practice: (() => {
        const step = lesson.steps.find(item => item.type === "roleplay" && item.expectedPhrase)
          ?? lesson.steps.find(item => item.type === "review" && item.expectedPhrase);
        return step?.expectedPhrase ? { prompt: step.teacherPrompt, example: step.expectedPhrase } : undefined;
      })(),

      phrases: lesson.vocabulary.map(({ source, target, pronunciation, pronunciationTip, nativeAudioUrl }) => ({ source, target, pronunciation, pronunciationTip, nativeAudioUrl })),
    }))) ?? [];
    return [language, lessons];
  }));
  return <UnifiedTutorWorkspace initialContext={initialContext} languageLessons={languageLessons} hostedMemoryEnabled={isUnifiedPreview(process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF) && process.env.AYO_HOSTED_MEMORY_ENABLED==="true"} visionEnabled={visionAllowed({environment:process.env.VERCEL_ENV,branch:process.env.VERCEL_GIT_COMMIT_REF,enabled:process.env.AYO_VISION_ENABLED==="true",accessVerified:process.env.AYO_VISION_ACCESS_VERIFIED==="true",budgetApproved:process.env.AYO_VISION_BUDGET_APPROVED==="true"})} voiceEnabled={voicePreviewAllowed({environment:process.env.VERCEL_ENV,branch:process.env.VERCEL_GIT_COMMIT_REF,enabled:process.env.AYO_VOICE_ENABLED==="true",accessVerified:process.env.AYO_VOICE_ACCESS_VERIFIED==="true",budgetApproved:process.env.AYO_VOICE_BUDGET_APPROVED==="true"})} liveEnabled={unifiedLiveAllowed({
    environment: process.env.VERCEL_ENV,
    branch: process.env.VERCEL_GIT_COMMIT_REF,
    enabled: process.env.FOUNTAIN_UNIFIED_AI_ENABLED === "true",
    budgetApproved: process.env.FOUNTAIN_UNIFIED_BUDGET_APPROVED === "true",
    accessVerified: process.env.FOUNTAIN_UNIFIED_ACCESS_VERIFIED === "true",
  })} />;
}
