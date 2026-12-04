import { pilotIdentity } from "./pilotIdentity";

export function visionPilotUserAllowed(userId: string) {
  // Keep existing approved attachment accounts eligible during the migration.
  const configured = process.env.AYO_VISION_PILOT_USERS;
  const approved = configured ?? (process.env.FOUNTAINTALK_MULTILINGUAL_SPEECH === "true"
    ? process.env.FOUNTAINTALK_SPEECH_PILOT_USERS : undefined);
  return (approved ?? "").split(",").some(id => id.trim() === userId);
}

export async function visionPilotAccess(request: Request) {
  const access = await pilotIdentity(request);
  if (!visionPilotUserAllowed(access.userId)) throw Error("Not authorised");
  return access;
}
