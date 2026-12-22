// Compare only authored phrase variants. Preserve accents/tones and script.
export function normalizeLanguageAnswer(value:string) {
  return value.normalize("NFC").trim().toLocaleLowerCase()
    .replace(/^[\p{P}\s]+|[\p{P}\s]+$/gu,"")
    .replace(/\s+/gu," ");
}
export function matchesLanguageAnswer(answer:string,example:string,acceptedAnswers:readonly string[]=[]){
  const normalized=normalizeLanguageAnswer(answer);
  return normalized.length>0 && [example,...acceptedAnswers].some(value=>normalizeLanguageAnswer(value)===normalized);
}
