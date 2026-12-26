const test = require('node:test')
const assert = require('node:assert/strict')
const { start, step } = require('../demo/refill.js')

test('only readings below 10% start an alert', () => {
  assert.equal(step(start(), 'reading', 10).phase, 'ready')
  assert.equal(step(start(), 'reading', 9).phase, 'alert')
  assert.throws(() => step(start(), 'reading', -1))
})

test('the 30 second partner window and 45 second call window are independent', () => {
  const alert = step(start(), 'reading', 9, 0)
  assert.equal(step(alert, 'intercept', null, 30000).phase, 'expired')
  const call = step(alert, 'intercept', null, 29999)
  assert.equal(call.deadline, 74999)
  assert.equal(step(call, 'intercept', null, 30001), call)
  assert.equal(step(call, 'answer', null, 74999).phase, 'expired')
  assert.equal(step(call, 'answer', null, 74998).phase, 'conversation')
  assert.equal(step(call, 'decline', null, 30000).kg, null)
})

test('the second exchange returns both cylinders to their owners', () => {
  let current = start()
  function act(action, value) {
    current = step(current, action, value)
    const ids = [current.atHome, current.inTransit, current.atStation].filter(Boolean).sort()
    assert.deepEqual(ids, ['A', 'B'])
  }
  for (const expected of ['B', 'A']) {
    act('reading', 9)
    act('intercept')
    act('answer')
    assert.equal(current.kg, null)
    act('request')
    for (const kg of [0, 13, NaN]) assert.throws(() => act('order', kg))
    act('order', 3)
    act('dispatch')
    assert.equal(current.inTransit, expected)
    act('swap')
    assert.equal(current.atHome, expected)
    assert.equal(current.level, 24)
    assert.equal(current.atStation, null)
    act('checkin')
  }
  assert.deepEqual([current.atHome, current.atStation, current.completed], ['A', 'B', 2])
})
