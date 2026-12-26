<img align="left" width="38" alt="" src="demo/flame.svg">

# Refillex

**Cooking gas refills and cylinder tracking in Port Harcourt, Nigeria**

A household with a 12.5 kg cylinder might only need 3 kg today. Refillex lets the customer choose how much gas to buy, arrange an exchange and see where their own cylinder goes.

**[Try the customer demo](https://refillex.tech/experience)** | [Watch the walkthrough](https://refillex.tech/progress#demo) | [Project progress](https://refillex.tech/progress) | [Become a partner](https://refillex.tech/partners)

## From a low reading to a refill

<p align="center">
  <img src="images/business-ring.png" width="31%" alt="A station receives a 30-second alert for a 12.5 kg cylinder">
  <img src="images/customer-incoming.png" width="31%" alt="The customer has 45 seconds to answer or decline the private call">
  <img src="images/offer.png" width="31%" alt="A driver reviews a delivery offer with cylinder capacity and the return trip">
</p>

*Refillex Business, Customer and Driver during a connected Version 2 test. The names, prices and orders shown are examples.*

1. **A reading drops below 10%.** Eligible stations and vendors have 30 seconds to respond. They see the cylinder size. The customer's name, number and address stay private.
2. **One partner gets the call.** The first successful response starts a private call. The customer has 45 seconds to answer or decline. Answering never places an order.
3. **The customer chooses the quantity.** They can compare scheduled delivery, urgent dispatch and station pickup before confirming.
4. **The driver completes the exchange.** The tracker moves to the replacement cylinder. The station checks in the returned cylinder, so the customer can follow both.

## What happens to the original cylinder?

The example pairs a household cylinder **A** with a station cylinder **B**. Both have the same capacity.

| After each confirmed handover | At home | With the driver | At the station |
| --- | --- | --- | --- |
| Before the first refill | A | — | B |
| First exchange | B | A | — |
| First return checked in | B | — | A |
| Second exchange | A | B | — |
| Second return checked in | A | — | B |

## Run the example offline

[Download the example](https://github.com/chukwuebukaprecious33/refillex/archive/refs/heads/main.zip), extract it and open [`demo/index.html`](demo/index.html) in a browser. No installation or account is required.

Select **Simulate 9% gas**, intercept the alert and answer the call. Choose **3 kg**, follow the delivery and check in the return. Run the second refill to bring cylinder A home. You can also decline a call or let a timer expire.

The example runs entirely on your device. It makes no network requests, places no calls and moves no money.

## Working with the code

Change the cylinder capacity, gas levels, quantities and response times in the `scenario` object at the top of [refill.js](demo/refill.js). The same file defines which actions are allowed at each step. [app.js](demo/app.js) renders the screens and [style.css](demo/style.css) controls the layout.

Run the [tests](test/refill.test.cjs) with Node.js 20 or later.

```sh
node --test test/refill.test.cjs
```

## Project status

Refillex has three Android apps and a shared order service. The current build simulates gas readings while hardware integration is pending. Lock-screen calls and two-way audio still need testing on physical phones.

This repository contains the public demonstration. The operational backend and account data remain private.

Built by [Maduka Chukwuebuka Precious](https://github.com/chukwuebukaprecious33), founder of [Refillex](https://refillex.tech/).
