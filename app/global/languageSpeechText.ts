/** Clean only language-conversation read-aloud text. Displayed teaching text is preserved. */
export function languageSpeechText(text:string):string{
 return text
  .replace(/(my name is|me llamo|je m'appelle|orúkọ mi ni|aha m bụ|sunana)\s*[:：]?\s*(?:[_＿]+|\[\s*(?:your name|name|insert name|practice name)\s*\]|\(\s*(?:your name|insert name|practice name)\s*\))/gi,(_match,prefix:string)=>prefix+" Alex")
  .replace(/我叫\s*[:：]?\s*(?:[_＿]+|\[\s*(?:your name|name|insert name|practice name)\s*\])/gi,"我叫小明")
  .replace(/\[\s*(?:your name|name|insert name|practice name|your answer|insert answer)\s*\]/gi," ")
  .replace(/\(\s*(?:your name|insert name|practice name|your answer|insert answer)\s*\)/gi," ")
  .replace(/[_＿]+/g," ")
  .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm,"")
  .replace(/\s+([,.!?，。！？])/g,"$1")
  .replace(/[ \t]{2,}/g," ")
  .trim();
}
