import type {Metadata} from "next";
import LearningSignupForm from "./LearningSignupForm";
import {DEFAULT_LEARNING_NEXT, learningAccount, learningNext} from "./journey";

export const metadata: Metadata = { title: "Create your free learning account | Fountain Prep", robots: {index: false, follow: false} };

export default async function LearningSignupPage({searchParams}: {searchParams: Promise<{next?: string | string[]; account?: string | string[]}>}) {
  const params = await searchParams;
  const next = learningNext(typeof params.next === "string" ? params.next : null) ?? DEFAULT_LEARNING_NEXT;
  return <LearningSignupForm key={next} next={next} initialAccount={learningAccount(next, typeof params.account === "string" ? params.account : undefined)}/>;
}
