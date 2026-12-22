"use client";
import { useGlobalProgress } from "@/app/global/ProgressProvider";
import { useEffect, useState } from "react";
import { deviceStorageKey, emptyDeviceProgress, parseDeviceProgress, recordDeviceProgress, type DeviceProgress, type PracticeResult } from "./deviceProgress";

/** Instances are keyed by learning context. Storage is only read client-side. */
export function useDeviceProgress(scope: string, allowed: readonly string[]) {
  const key = deviceStorageKey(scope);
  const cloud=useGlobalProgress();
  const [progress, setProgress] = useState<DeviceProgress>(emptyDeviceProgress);
  const [enabled, setEnabled] = useState(false);
  const [message, setMessage] = useState("");
  const allowedKey = JSON.stringify(allowed);
  useEffect(() => {
    const ids: string[] = JSON.parse(allowedKey);
    try {
      const value = parseDeviceProgress(window.localStorage.getItem(key), ids);
      setProgress(value ?? emptyDeviceProgress()); setEnabled(value !== null);
    } catch { setProgress(emptyDeviceProgress()); setEnabled(false); }
    setMessage("");
    const update = (event: StorageEvent) => {
      if (event.key !== key) return;
      const value = parseDeviceProgress(event.newValue, ids);
      setProgress(value ?? emptyDeviceProgress()); setEnabled(value !== null);
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, [key, allowedKey]);
  function enable() {
    try { window.localStorage.setItem(key, JSON.stringify(progress)); setEnabled(true); setMessage("Practice history is saved on this device only."); }
    catch { setMessage("This browser does not allow saving practice history."); }
  }
  function clear() {
    try { window.localStorage.removeItem(key); setEnabled(false); setProgress(emptyDeviceProgress()); setMessage("Saved practice history removed."); }
    catch { setMessage("Could not remove saved history. Clear this site's storage in your browser."); }
  }
  function record(id: string, result: PracticeResult) {
    const next = recordDeviceProgress(progress, id, result, allowed);
    setProgress(next);
    cloud?.record({scope,item:id,...result});
    if (enabled) {
      try { window.localStorage.setItem(key, JSON.stringify(next)); }
      catch { setMessage("Could not update saved practice history; this result remains in the current session."); }
    }
  }
  const syncedResults=Object.fromEntries((cloud?.enabled?cloud.results:[]).filter(r=>r.scope===scope&&allowed.includes(r.item)).map(r=>[r.item,{correct:r.correct,total:r.total}]));
  return { progress: {version:1 as const,results:{...progress.results,...syncedResults}}, enabled, message, enable, clear, record };
}
