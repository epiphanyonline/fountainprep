import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {BusinessOverview,type BusinessReport,type SupportReport} from "./BusinessOverview";
const business:BusinessReport={customerWallets:0,adminWallets:1,unclassifiedWallets:0,newCustomerWallets30d:0,activeCustomers30d:0,exhaustedStarter:0,outOfCredits:0,payingCustomers:0,checkoutCustomers:0,checkoutOrders:0,customerPaidOrders:0,customerPendingOrders:0,customerExpiredOrders:0,customerRefundedOrders:0,customerReviewOrders:0,adminOrders:2,allCheckoutOrders:2,allExpiredOrders:1,allRefundedOrders:1,customerUsage:[],recentOrders:[]};
const support:SupportReport={tickets:18,newTickets30d:0,resolved:15,outstanding:3,open:0,pending:3,unread:0,highPriority:0,awaitingFirstReply:0,overdueFirstReply:0,repliedTickets:6,avgFirstReplyHours:163.1,faqAnswers:2,aiAnswers:1,handoffs:1,supportEvents:[],categories:[],recentOutstanding:[]};
describe("admin business reporting",()=>{
 it("separates admin wallets from real customer conversion and labels support scope",()=>{
  const html=renderToStaticMarkup(<BusinessOverview report={business} support={support} environment="live"/>);
  expect(html).toContain("Customer learning wallets");expect(html).toContain("2 admin orders");expect(html).toContain("No non-admin customer credit consumption");expect(html).toContain("83.3% resolution rate");expect(html).toContain("163.1h");expect(html).toContain("/admin/messages");expect(html).not.toContain("NaN");
 });
 it("distinguishes missing records from zero",()=>{
  const html=renderToStaticMarkup(<BusinessOverview report={null} support={null} environment="test"/>);
  expect(html).toContain("Customer report unavailable");expect(html).toContain("Support report unavailable");expect(html).toContain("not test-only");
 });
 it("shows original charge currency and distinct successful purchase and checkout metrics",()=>{
  const data={...business,customerWallets:4,payingCustomers:1,customerPaidOrders:1,customerUsage:[{feature:"kids_lesson",requests:3,credits:3,learners:1}],recentOrders:[{id:"example-order",full_name:"Example Customer",email:null,role:"PARENT",pack:"starter",credits:40,amount_pence:399,currency:"usd",status:"paid",created_at:"2027-01-01T00:00:00Z",paid_at:"2027-01-01T00:01:00Z",checkout_created:true}]};
  const html=renderToStaticMarkup(<BusinessOverview report={data} support={support} environment="live"/>);
  expect(html).toContain("25.0%");expect(html).toContain("US$3.99");expect(html).toContain("Fountain Kids");expect(html).toContain("Example Customer");
 });
});