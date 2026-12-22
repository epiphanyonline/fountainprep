import {describe,it,expect} from "vitest";
import {ieltsReading,ieltsListening} from "./ieltsMockBank";
describe("IELTS original paper bank",()=>{
 it("includes forty questions in both reading variants and listening",()=>{
  for(const bank of [ieltsReading("academic"),ieltsReading("general"),ieltsListening()]){
   expect(bank.questions).toHaveLength(40);
   expect(new Set(bank.questions.map(q=>q.id)).size).toBe(40);
   for(const q of bank.questions){expect(q.options.filter(o=>o.id===q.correctId)).toHaveLength(1);expect(new Set(q.options.map(o=>o.text)).size).toBe(4);}
  }
 });
});
