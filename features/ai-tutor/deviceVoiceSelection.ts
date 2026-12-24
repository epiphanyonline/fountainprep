/** Match the requested locale, prioritising local voices without substituting another language. */
export function chooseDeviceVoice<T extends {lang:string;localService:boolean}>(voices:readonly T[],locale:string,allowBrowserService=false):T|undefined{
 const normal=(s:string)=>s.toLowerCase().replace(/_/g,"-");
 const target=normal(locale),lang=target.split("-")[0],matches=voices.filter(v=>normal(v.lang).split("-")[0]===lang);
 const local=matches.filter(v=>v.localService);
 return local.find(v=>normal(v.lang)===target)??local[0]??(allowBrowserService?(matches.find(v=>normal(v.lang)===target)??matches[0]):undefined);
}
