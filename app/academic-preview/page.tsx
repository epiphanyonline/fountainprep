import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AcademicStudy from "@/features/ai-tutor/AcademicStudy";
import { isIntegratedMvpPreview } from "@/features/ai-tutor/previewScope";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Academic learning — Fountain Prep preview", robots: { index: false, follow: false } };
export default function AcademicPreviewPage() {
  if (!isIntegratedMvpPreview(process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF)) notFound();
  return <AcademicStudy />;
}
