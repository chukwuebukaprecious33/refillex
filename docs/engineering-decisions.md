# Engineering decisions in the public model

## An alert is separate from an order

A station response permits a conversation. Answering leaves the order quantity unset. Only a subsequent customer request can open quantity selection. Repeated station responses during an active call have no effect.

## Time is explicit

The fixture stores elapsed milliseconds. Replay rejects decreasing timestamps and processes equal timestamps in input order. The state machine evaluates the active deadline before each action. A `tick` advances the clock without a user action. At the exact deadline, expiry takes precedence.

## Custody survives the exchange

Two cylinders occupy three possible locations. A swap changes which cylinder is at home. The return remains open until the station confirms receipt. The number of completed returns and the location of the original cylinder therefore answer different questions.

## Counting sessions

Stage counts describe the number of sessions reaching each stage at least once. A retry can contribute another transition without increasing the count for that stage. Declines and expiries describe the final state. These counts describe synthetic sessions only.

## Reproducible example

```js
const session = require('./api-examples/exchange.json')
const { replay } = require('./automation/replay.js')
const { outcomes } = require('./research/outcomes.js')

const exchange = replay(session)
const totals = outcomes([session])
```

The fixture contains two low readings and two station attempts. Its trace has a single alert, a single call and one completed return. The original cylinder is at the station. The existing tests in `test/refill.test.cjs` also cover the second exchange.
