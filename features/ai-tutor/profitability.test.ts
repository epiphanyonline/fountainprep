import {describe,expect,it} from "vitest";
import {estimateCreditContribution,KIDS_AUDIO_PRODUCTION_USD} from "./profitability";
describe("credit contribution",()=>{
 const totals={grossPence:299,knownFeesPence:25,unknownFeeGrossPence:0,unknownFeeOrders:0,knownCostUsd:.1,unknownCostCredits:2,paidOutstanding:40};
 it("counts the one-off content cost once only in live, never per credit or replay",()=>{
  const live=estimateCreditContribution(totals,"live",.85,1),test=estimateCreditContribution(totals,"test",.85,1);
  expect(live.audioProductionUsd).toBe(KIDS_AUDIO_PRODUCTION_USD);
  expect(test.audioProductionUsd).toBe(0);
  expect(test.contribution-live.contribution).toBeCloseTo(KIDS_AUDIO_PRODUCTION_USD*.85*100);
  expect(live.contribution).toBeCloseTo(299-25-8.5-2-40-KIDS_AUDIO_PRODUCTION_USD*.85*100);
 });
});
