"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import { learningContextLabel, learningEntry } from "./learningContext";
import { learningProgress } from "./learningProgress";
import type { MemorySnapshot } from "./unifiedMemoryPersistence";

export default function SavedLearningProgress() {
  const [snapshot, setSnapshot] = useState<MemorySnapshot | null>(null);

  useEffect(() => {
    let pending: AbortController | undefined;
    let userId: string | undefined;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "INITIAL_SESSION" && event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
      if (event === "SIGNED_IN" && userId === session?.user.id) return;
      userId = session?.user.id;
      pending?.abort();
      setSnapshot(null);
      if (!session) return;
      const controller = new AbortController();
      pending = controller;
      void fetch("/api/ai-tutor-preview/memory", {
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
        headers: { Authorization: "Bearer " + session.access_token },
      }).then(async response => {
        if (!response.ok) return;
        const data = await response.json();
        if (!controller.signal.aborted && data.status === "saved_progress") setSnapshot(data);
      }).catch(() => undefined);
    });
    return () => { pending?.abort(); subscription.unsubscribe(); };
  }, []);

  if (!snapshot) return null;
  const rows = learningProgress(snapshot).filter(row => row.attempted > 0 || row.exchanges > 0);
  return <section className="message-card">
    <h2>Your AYO learning progress</h2>
    {rows.length ? <ul>{rows.map(row => <li key={row.key}>
      <strong>{learningContextLabel(row.context)}</strong>
      {row.available > 0 && <p>{row.correct} correct across {row.attempted} of {row.available} sample questions</p>}
      <p>{row.exchanges} completed AI exchanges</p>
    </li>)}</ul> : <p>Complete a knowledge check to start tracking your progress.</p>}
    {snapshot.activityWindowLimited && <p>Exchange totals cover recent activity.</p>}
    <Link href={rows.length === 1 ? "/ai-tutor-preview/unified?learn=" + learningEntry(rows[0].context) : "/ai-tutor-preview/unified"}>
      Continue learning with AYO
    </Link>
  </section>;
}
