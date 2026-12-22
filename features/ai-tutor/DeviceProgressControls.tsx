"use client";
import type { useDeviceProgress } from "./useDeviceProgress";
export default function DeviceProgressControls({ history }: { history: ReturnType<typeof useDeviceProgress> }) {
  return <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
    <p>{history.enabled ? "Device-saved practice enabled. This is not an account record or certificate." : "Practice history stays in this session unless you choose to save it on this device."}</p>
    <p className="mt-1">Only practice counts and scores are saved, not your name or answers. Anyone sharing this browser can see them.</p>
    <button type="button" onClick={history.enabled ? history.clear : history.enable} className="mt-2 font-semibold text-violet-800 underline">{history.enabled ? "Clear and stop saving practice history" : "Save practice history on this device"}</button>
    {history.message && <p role="status" className="mt-1">{history.message}</p>}
  </div>;
}
