// Actual, one-off verified AI Gateway spend for the released 451-clip Fountain Kids
// reference library (batch recorded before launch). This was generated outside
// the credit-debit ledger; do not allocate it to each replay or debit.
export const KIDS_AUDIO_PRODUCTION_USD = 0.47286188;
export type ProfitabilityInputs={grossPence:number;knownFeesPence:number;unknownFeeGrossPence:number;unknownFeeOrders:number;knownCostUsd:number;unknownCostCredits:number;paidOutstanding:number};
export function estimateCreditContribution(totals:ProfitabilityInputs,environment:"live"|"test",fx:number,reserve:number){
 const cost=totals.knownCostUsd*fx*100;
 const audioProductionUsd=environment==="live"?KIDS_AUDIO_PRODUCTION_USD:0;
 const audioProduction=audioProductionUsd*fx*100;
 const fees=Math.ceil(totals.unknownFeeGrossPence*0.0515+totals.unknownFeeOrders*20);
 const unknown=totals.unknownCostCredits*reserve;
 const future=totals.paidOutstanding*reserve;
 return {cost,audioProductionUsd,audioProduction,fees,unknown,future,contribution:totals.grossPence-totals.knownFeesPence-fees-cost-audioProduction-unknown-future};
}
