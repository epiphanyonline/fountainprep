import LegacyHomePage from "./LegacyHomePage";
import GlobalHome from "./global/GlobalHome";
import {globalPublicEnabled,globalReleasePreviewEnabled,globalPortalLiveEnabled} from "@/features/ai-tutor/globalPolicy";
export const dynamic="force-dynamic";
export default function HomePage(){
 const preview=globalReleasePreviewEnabled(process.env);
 if(globalPublicEnabled(process.env)||preview)return <GlobalHome mode={preview?"test":"live"} root aiAvailable={preview||globalPortalLiveEnabled(process.env)}/>;
 return <LegacyHomePage/>;
}
