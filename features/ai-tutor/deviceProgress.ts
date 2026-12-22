/** Device-only, opt-in practice history. Never store learner identifiers, text, or transcripts. */
export type PracticeResult = { correct: number; total: number };
export type DeviceProgress = { version: 1; results: Record<string, PracticeResult> };
export const emptyDeviceProgress = (): DeviceProgress => ({ version: 1, results: {} });
const validId = (id: string) => /^[a-zA-Z0-9:_-]{1,120}$/.test(id) && !["__proto__", "constructor", "prototype"].includes(id);
function validResult(value: unknown): value is PracticeResult {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const { correct, total } = value as Record<string, unknown>;
  return typeof correct === "number" && Number.isSafeInteger(correct) && typeof total === "number" && Number.isSafeInteger(total) && total > 0 && total <= 1000 && correct >= 0 && correct <= total;
}
export function parseDeviceProgress(raw: string | null, allowed: readonly string[]): DeviceProgress | null {
  if (!raw || raw.length > 100_000) return null;
  try {
    const value = JSON.parse(raw);
    if (value?.version !== 1 || !value.results || typeof value.results !== "object" || Array.isArray(value.results)) return null;
    const ids = new Set(allowed);
    const results: Record<string, PracticeResult> = {};
    for (const [id, result] of Object.entries(value.results)) {
      if (validId(id) && ids.has(id) && validResult(result)) results[id] = { correct: result.correct, total: result.total };
    }
    return { version: 1, results };
  } catch { return null; }
}
/** Keep the most recent result, never treat a completed practice as a certified grade. */
export function recordDeviceProgress(progress: DeviceProgress, id: string, result: PracticeResult, allowed: readonly string[]): DeviceProgress {
  if (!validId(id) || !allowed.includes(id) || !validResult(result)) return progress;
  return { version: 1, results: { ...progress.results, [id]: { correct: result.correct, total: result.total } } };
}
export function deviceStorageKey(scope: string): string {
  if (!validId(scope)) throw Error("Invalid learning scope");
  return `fountainprep:device-practice:v1:${scope}`;
}
