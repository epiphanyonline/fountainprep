export type LearningAccount = "ADULT_LEARNER" | "PARENT";
export const DEFAULT_LEARNING_NEXT = "/global?learn=credits";

/** The AI entry points are intentionally separate from booking and academy destinations. */
export function learningNext(value: string | null | undefined): string | null {
  if (!value || value.length > 2048 || /[\\\x00-\x1f\x7f#]/.test(value)) return null;
  if (value !== "/global" && !value.startsWith("/global?")) return null;
  if (new URLSearchParams(value.split("?")[1]).get("learn") === "human") return null;
  return value;
}

export function learningArea(next: string): string {
  return new URLSearchParams(next.split("?")[1]).get("learn") ?? "";
}

export function requiresParent(next: string): boolean {
  return learningArea(next) === "kids";
}

export function destinationLabel(next: string): string {
  const area = learningArea(next);
  switch (area) {
    case "kids": return "Fountain Kids";
    case "exam": case "exam-tutor": return "Exam Preparation";
    case "interview": case "professional": case "career-skills": return "Job Interview Preparation";
    case "language": return "Language Learning";
    case "finance": case "finance-tutor": return "Financial Literacy";
    case "academic": case "general": case "homework": return "Academic Support";
    default: return "Fountain Prep learning centres";
  }
}

export function learningSignupHref(next?: string | null, account?: LearningAccount): string {
  const params = new URLSearchParams({next: learningNext(next) ?? DEFAULT_LEARNING_NEXT});
  if (account) params.set("account", account === "PARENT" ? "parent" : "adult");
  return "/signup/learning?" + params.toString();
}

export function learningLoginHref(next: string, welcome = false): string {
  const params = new URLSearchParams({next: learningNext(next) ?? DEFAULT_LEARNING_NEXT});
  if (welcome) params.set("welcome", "1");
  return "/login?" + params.toString();
}

export function learningAccount(next: string, account?: string): LearningAccount {
  return requiresParent(next) || account === "parent" ? "PARENT" : "ADULT_LEARNER";
}

/** Reuse the existing auth trigger: no new role, no client-side profile writes. */
export function learningMetadata(name: string, next: string, account: LearningAccount, timezone: string) {
  return {
    role: "PARENT" as const,
    account_type: requiresParent(next) ? "PARENT" as const : account,
    full_name: name.trim(),
    country: "Other",
    timezone: timezone || "UTC",
  };
}
