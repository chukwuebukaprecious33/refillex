'use strict'

const { replay } = require('../automation/replay.js')

// Count entry into each stage once per session, including sessions with retries.
function outcomes(sessions) {
  if (!Array.isArray(sessions)) throw new TypeError('Expected a list of sessions')
  const counts = {
    sessions: sessions.length,
    alerted: 0,
    answered: 0,
    ordered: 0,
    exchanged: 0,
    returned: 0,
    endedDeclined: 0,
    endedExpired: 0,
  }
  for (const session of sessions) {
    const { trace, outcome } = replay(session)
    const reached = new Set(trace.map(event => event.to))
    if (reached.has('alert')) counts.alerted++
    if (reached.has('conversation')) counts.answered++
    if (reached.has('booked')) counts.ordered++
    if (reached.has('returning')) counts.exchanged++
    if (reached.has('complete')) counts.returned++
    if (outcome === 'declined') counts.endedDeclined++
    if (outcome === 'expired') counts.endedExpired++
  }
  return counts
}

module.exports = { outcomes }
