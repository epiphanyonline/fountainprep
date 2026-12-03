import {notFound} from "next/navigation";
import ReviewerDashboard from "./ReviewerDashboard";
export default function Page(){
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_PROJECT_REVIEW_ENABLED!=="true")notFound();
 return <ReviewerDashboard/>;
}
