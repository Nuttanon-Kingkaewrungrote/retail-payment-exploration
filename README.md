# Retail payment and delivery demo

A furniture store can dispatch an order after a deposit, but the driver needs a confirmed full payment before handing it over. This independent, AI-assisted prototype lets a merchant, customer and driver work through that decision with a shared sample order.

## Try the order

1. In **Merchant**, choose the 30% deposit on THB 25,000 and generate the demo QR. Confirm the matching THB 7,500.
2. In **Delivery**, dispatch the order and mark it as arrived. Handover remains blocked.
3. In **Customer**, simulate verification, generate the THB 17,500 balance request and report payment.
4. Return to **Merchant** to confirm, then **Delivery** to complete handover.

Use **Demo controls** to advance time or replay a confirmation. A pending or expired request blocks a retry until the merchant resolves it. For cancellation, the proposed 24-hour cutoff uses the time of the request. Late requests require review.

## Run locally

Use Node.js 24 or 26 with npm.

~~~sh
npm ci
npm run dev
~~~

For verification, run these commands from the project root.

~~~sh
node --test model.test.mjs promptpay.test.mjs
npm run lint
npm run build
~~~

## Scope and limits

The React and TypeScript demo uses fictional data in one browser tab. Reloading clears the order. Verification, refunds, stock and POS updates are simulated. Mobile checkout on the private network is a snapshot and does not sync with the merchant.

**Real-money warning.** A separate local-only PromptPay utility generates transferable QR codes using a number entered by the operator. Scanners can read the number. It does not verify bank receipts or mark the sample order as paid. Use the simulation for the walkthrough. No live bank integration or in-store user testing is claimed.
