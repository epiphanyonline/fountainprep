import {notFound} from "next/navigation";
import {isUnifiedPreview} from "@/features/ai-tutor/unifiedPreviewBoundary";
import UsageDashboard from "./UsageDashboard";
export const dynamic="force-dynamic";
export const metadata={title:"AYO usage monitor",robots:{index:false,follow:false}};
export default function Page(){
 if(!isUnifiedPreview(process.env.VERCEL_ENV,process.env.VERCEL_GIT_COMMIT_REF)||process.env.AYO_ADMIN_USAGE_ENABLED!=="true")notFound();
 return <UsageDashboard/>;
}
