import {describe,it,expect} from "vitest";
import {gatewayCost,mergeGatewayCost} from "./gatewayCost";
describe("provider billing telemetry",()=>{
 it("reads total charge including surcharge",()=>expect(gatewayCost({id:"gen-123",choices:[{message:{provider_metadata:{gateway:{cost:"0.002",surchargeCost:"0.001",gatewayCost:"0.003"}}}}],usage:{prompt_tokens:120,completion_tokens:80}},"openai/gpt-5-mini")).toMatchObject({generationId:"gen-123",costUsd:0.003,inputTokens:120,outputTokens:80}));
 it("retains the early generation ID and late usage across stream chunks",()=>{const first=gatewayCost({id:"gen-1",choices:[{delta:{content:"secret text"}}]},"model");const end=gatewayCost({choices:[{delta:{provider_metadata:{gateway:{cost:"0.0001"}}}}]},"model");expect(mergeGatewayCost(first,end)).toMatchObject({generationId:"gen-1",costUsd:0.0001});expect(JSON.stringify(first)).not.toContain("secret text");});
 it("does not treat absent or malformed costs as free",()=>{expect(gatewayCost({},"model").costUsd).toBeUndefined();expect(gatewayCost({usage:{cost:""}},"model").costUsd).toBeUndefined();});
});
