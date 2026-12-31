// Public live-tutoring catalogue only. Historical bookings and AI curricula
// retain their own subject/language labels.
export const LIVE_SUBJECTS = ["Maths", "English", "Physics", "Yoruba", "Igbo"] as const;
export const LIVE_LANGUAGES = ["Yoruba", "Igbo"] as const;

export function isLiveSubject(name: string | null | undefined): boolean {
  const normalised = name?.trim().toLowerCase();
  return normalised === "mathematics" || LIVE_SUBJECTS.some(subject => subject.toLowerCase() === normalised);
}
