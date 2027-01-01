import type {LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import {LANGUAGES} from "@/features/ai-tutor/learningContext";
type Language=typeof LANGUAGES[number];
type Row=readonly [source:string,situation:string,spanish:string,mandarin:string,yoruba:string,igbo:string,hausa:string,french:string];
const groups:readonly {id:string;title:string;rows:readonly Row[]}[]=[
 {id:"conversation-repair",title:"Keep a conversation going",rows:[
  ["I understand.","The other speaker explained a new word; tell them you understand.","Entiendo.","我明白。","Mo lóye.","Aghọtara m.","Na fahimta.","Je comprends."],
  ["I don't understand.","Ask for help when a phrase is unclear.","No entiendo.","我不明白。","Mi ò lóye.","Aghọtaghị m.","Ban fahimta ba.","Je ne comprends pas."],
  ["Please speak slowly.","The other speaker is speaking too quickly.","Habla despacio, por favor.","请说慢一点。","Jọ̀wọ́, sọ̀rọ̀ díẹ̀díẹ̀.","Biko, kwuo nwayọọ.","Don Allah, yi magana a hankali.","Parlez lentement, s’il vous plaît."],
  ["Please repeat.","You missed a sentence; ask to hear it again.","Repite, por favor.","请再说一遍。","Jọ̀wọ́, tún sọ ọ́.","Biko, kwuo ya ọzọ.","Don Allah, sake faɗa.","Répétez, s’il vous plaît."],
  ["No problem.","A friend apologises for a small mistake; reassure them.","No hay problema.","没问题。","Kò sí ìṣòro.","Nsogbu adịghị.","Babu matsala.","Pas de problème."]
 ]},
 {id:"journey",title:"Getting around and asking for help",rows:[
  ["Where is the market?","Ask a passer-by for directions to the market.","¿Dónde está el mercado?","市场在哪里？","Níbo ni ọjà wà?","Ebee ka ahịa dị?","Ina kasuwa take?","Où est le marché ?"],
  ["Where is the toilet?","Ask politely for the toilet in a public place.","¿Dónde está el baño?","洗手间在哪里？","Níbo ni ilé ìgbọ̀nsẹ̀ wà?","Ebee ka ụlọ mposi dị?","Ina bayan gida yake?","Où sont les toilettes ?"],
  ["I need help.","Explain that you need assistance.","Necesito ayuda.","我需要帮助。","Mo nílò ìrànlọ́wọ́.","Achọrọ m enyemaka.","Ina buƙatar taimako.","J’ai besoin d’aide."],
  ["I am going to school.","Tell a friend your destination.","Voy a la escuela.","我要去学校。","Mo ń lọ sí ilé ẹ̀kọ́.","Ana m aga ụlọ akwụkwọ.","Zan tafi makaranta.","Je vais à l’école."],
  ["I am here.","Tell a person you have arrived.","Estoy aquí.","我在这里。","Mo wà níbí.","Anọ m ebe a.","Ina nan.","Je suis ici."]
 ]},
 {id:"shopping",title:"Buying things and ordering food",rows:[
  ["How much is this?","You are interested in an item at a shop.","¿Cuánto cuesta esto?","这个多少钱？","Èló ni èyí?","Ego ole ka nke a bụ?","Nawa ne wannan?","Combien ça coûte ?"],
  ["It is too expensive.","Politely explain that a price is higher than expected.","Es demasiado caro.","太贵了。","Ó gbówó jù.","Ọ dị oke ọnụ.","Ya yi tsada sosai.","C’est trop cher."],
  ["I want to buy this.","You have chosen an item in a shop.","Quiero comprar esto.","我想买这个。","Mo fẹ́ ra èyí.","Achọrọ m ịzụ nke a.","Ina so in sayi wannan.","Je veux acheter ça."],
  ["I am hungry.","Tell a friend it is time to eat.","Tengo hambre.","我饿了。","Ebi ń pa mí.","Agụụ na-agụ m.","Ina jin yunwa.","J’ai faim."],
  ["I am thirsty.","Tell a friend you would like a drink.","Tengo sed.","我渴了。","Òǹgbẹ ń gbẹ mí.","Akpịrị na-akpọ m nkụ.","Ina jin ƙishirwa.","J’ai soif."]
 ]},
 {id:"daily",title:"Daily life and preferences",rows:[
  ["I am happy.","Tell a friend how you feel.","Estoy feliz.","我很高兴。","Inú mi dùn.","Obi dị m ụtọ.","Ina farin ciki.","Je suis content(e)."],
  ["I am tired.","Say how you feel after a busy day.","Estoy cansado/a.","我累了。","Ó rẹ̀ mí.","Ike gwụrụ m.","Na gaji.","Je suis fatigué(e)."],
  ["I like music.","Tell someone about an interest.","Me gusta la música.","我喜欢音乐。","Mo fẹ́ràn orin.","Egwu na-amasị m.","Ina son kiɗa.","J’aime la musique."],
  ["Today","When discussing plans, identify the current day.","Hoy","今天","Òní","Taa","Yau","Aujourd’hui"],
  ["Tomorrow","Make a simple plan for the next day.","Mañana","明天","Ọ̀la","Echi","Gobe","Demain"]
 ]}
];
const mandarinPinyin:Record<string,readonly string[]>={
 "conversation-repair":["wǒ míngbai","wǒ bù míngbai","qǐng shuō màn yìdiǎn","qǐng zài shuō yí biàn","méi wèntí"],
 journey:["shìchǎng zài nǎlǐ","xǐshǒujiān zài nǎlǐ","wǒ xūyào bāngzhù","wǒ yào qù xuéxiào","wǒ zài zhèlǐ"],
 shopping:["zhège duōshao qián","tài guì le","wǒ xiǎng mǎi zhège","wǒ è le","wǒ kě le"],
 daily:["wǒ hěn gāoxìng","wǒ lèi le","wǒ xǐhuan yīnyuè","jīntiān","míngtiān"]
};
export function expandedLanguageLessons(language:Language):LanguageLesson[]{
 const column=LANGUAGES.indexOf(language)+2;
 return groups.flatMap(group=>group.rows.map((row,i)=>{
  const target=row[column] as string;
  const accepted=language==="french"&&target.includes("(e).")?[target.replace("(e)",""),target.replace("(e)","e")]:language==="spanish"&&target.includes("o/a.")?[target.replace("o/a","o"),target.replace("o/a","a")]:[];
  const pronunciation=language==="mandarin"?mandarinPinyin[group.id]?.[i]:undefined;
  if(pronunciation)accepted.push(pronunciation,pronunciation.normalize("NFD").replace(/[\u0300-\u036f]/g,""));
  return {id:language+"-global-"+group.id+"-"+(i+1),unit:group.title,unitId:language+"-"+group.id,title:row[0],objective:"Use this expression in a natural exchange and recognise its meaning.",phrases:[{source:row[0],target,pronunciation}],practice:{prompt:row[1]+" Write the target-language expression.",example:target,acceptedAnswers:accepted}};
 }));
}
