/** The combined MVP is validation-only; it never grants live-provider or storage access. */
export const INTEGRATED_MVP_BRANCH = "integration/unified-mvp-december-2026";
export function isIntegratedMvpPreview(environment?: string, branch?: string): boolean {
  return environment === "preview" && branch === INTEGRATED_MVP_BRANCH;
}
export function isUnifiedWorkspacePreview(environment?: string, branch?: string): boolean {
  return environment === "preview" && (branch === "feature/unified-ai-tutor" || branch === INTEGRATED_MVP_BRANCH);
}
