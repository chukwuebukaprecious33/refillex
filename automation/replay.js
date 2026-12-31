'use strict'

const { start, step, scenario } = require('../demo/refill.js')
const { levelPercent } = require('../iot/simulator.js')

const actions = new Set([
  'reading', 'intercept', 'answer', 'decline', 'request', 'order',
  'dispatch', 'swap', 'checkin', 'tick',
])

function validate(event, previousTime) {
  if (!event || typeof event !== 'object' || Array.isArray(event) ||
      !Object.hasOwn(event, 'action') || !Object.hasOwn(event, 'atMs') ||
      !actions.has(event.action)) throw new TypeError('Unknown event')
  if (!Number.isSafeInteger(event.atMs) || event.atMs < previousTime ||
      event.atMs > 86400000) throw new RangeError('Invalid session time')
  const fields = ['action', 'atMs']
  if (event.action === 'reading') fields.push('remainingGrams')
  if (event.action === 'order') fields.push('quantityGrams')
  if (Object.keys(event).length !== fields.length ||
      fields.some(key => !Object.hasOwn(event, key))) throw new TypeError('Unexpected event fields')
}

// One session begins at a relative time of zero. The public demo owns all transitions.
function replay(events) {
  if (!Array.isArray(events) || !events.length || events.length > 1000)
    throw new RangeError('Expected 1 to 1000 events')
  let state = start()
  let last = 0
  const trace = []
  for (const event of events) {
    validate(event, last)
    const { action, atMs } = event
    last = atMs
    let value
    if (action === 'reading') {
      value = levelPercent(event.remainingGrams, scenario.capacity * 1000)
    }
    if (action === 'order') {
      if (!Number.isSafeInteger(event.quantityGrams) || event.quantityGrams <= 0 ||
          event.quantityGrams > scenario.capacity * 1000) throw new RangeError('Invalid order quantity')
      value = event.quantityGrams / 1000
    }
    const next = step(state, action, value, atMs)
    if (state.phase !== next.phase) {
      // Project only the phase change. Never echo arbitrary event objects.
      trace.push({ atMs, from: state.phase, to: next.phase })
    }
    state = next
  }
  return {
    trace,
    outcome: state.phase,
    completed: state.completed,
    originalAtHome: state.atHome === 'A',
  }
}

module.exports = { replay }
