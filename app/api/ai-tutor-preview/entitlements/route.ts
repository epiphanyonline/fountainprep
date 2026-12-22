import { runtimePilotSettings, isReviewedPilotBranch } from "@/features/ai-tutor/pilotEnvironment";
import { pilotIdentity } from "@/features/ai-tutor/pilotIdentity";
import { PILOT_ALLOWANCES, type AyoFeature } from "@/features/ai-tutor/pilotEntitlements";
import { textPilotUserAllowed } from "@/features/ai-tutor/textPilotAccess";
import { unifiedLiveAllowed } from "@/features/ai-tutor/unifiedPreviewBoundary";
import { voicePreviewAllowed } from "@/features/ai-tutor/unifiedVoice";
import { visionAllowed } from "@/features/ai-tutor/visionAttachment";
import { visionPilotUserAllowed } from "@/features/ai-tutor/visionPilotAccess";

export const dynamic = "force-dynamic";
const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request: Request) {
  const preview = runtimePilotSettings(process.env);
  if (!isReviewedPilotBranch(preview)) return reply(404, { error: "not_found" });
  try {
    const { userId, db } = await pilotIdentity(request);
    const features: AyoFeature[] = [];
    if (unifiedLiveAllowed({
      ...preview,
      enabled: process.env.FOUNTAIN_UNIFIED_AI_ENABLED === "true",
      accessVerified: process.env.FOUNTAIN_UNIFIED_ACCESS_VERIFIED === "true",
      budgetApproved: process.env.FOUNTAIN_UNIFIED_BUDGET_APPROVED === "true",
    }) && textPilotUserAllowed(userId, process.env.AYO_TEXT_PILOT_USERS)) features.push("text");
    if (voicePreviewAllowed({
      ...preview,
      enabled: process.env.AYO_VOICE_ENABLED === "true",
      accessVerified: process.env.AYO_VOICE_ACCESS_VERIFIED === "true",
      budgetApproved: process.env.AYO_VOICE_BUDGET_APPROVED === "true",
    }) && process.env.FOUNTAINTALK_MULTILINGUAL_SPEECH === "true" &&
      (process.env.FOUNTAINTALK_SPEECH_PILOT_USERS ?? "").split(",").some(id => id.trim() === userId)) features.push("voice");
    if (visionAllowed({
      ...preview,
      enabled: process.env.AYO_VISION_ENABLED === "true",
      accessVerified: process.env.AYO_VISION_ACCESS_VERIFIED === "true",
      budgetApproved: process.env.AYO_VISION_BUDGET_APPROVED === "true",
    }) && visionPilotUserAllowed(userId)) features.push("vision");
    if (!features.length) return reply(403, { error: "not_authorised" });

    const day = new Date().toISOString().slice(0, 10);
    const { data, error } = await db.from("ayo_pilot_usage").select("used").eq("day", day).eq("scope", "user:" + userId).maybeSingle();
    if (error) return reply(503, { error: "usage_unavailable" });
    const used = data?.used ?? 0;
    const dailyRequests = PILOT_ALLOWANCES.userDaily;
    return reply(200, { source: "pilot", features, dailyRequests, used, remaining: Math.max(0, dailyRequests - used), day, timezone: "UTC", commercialEnabled: false });
  } catch {
    return reply(403, { error: "not_authorised" });
  }
}
