'use strict'

// Kilograms, percentages and milliseconds for the offline example.
const scenario = Object.freeze({
  capacity: 12.5,
  initialLevel: 18,
  lowThreshold: 10,
  reading: 9,
  quantities: Object.freeze([3, 1, 6, 12.5]),
  windowMs: Object.freeze({ alert: 30_000, call: 45_000, conversation: 120_000 }),
})

const Refill = (() => {
  const { capacity, initialLevel, lowThreshold, windowMs } = scenario

  function start() {
    return {
      phase: 'ready',
      atHome: 'A',
      atStation: 'B',
      inTransit: null,
      completed: 0,
      level: initialLevel,
      kg: null,
      deadline: null,
    }
  }

  function step(state, action, value, now = Date.now()) {
    const { phase, deadline } = state
    if (deadline && now >= deadline) return { ...state, phase: 'expired', deadline: null }
    const move = (next, changes = {}) => ({
      ...state,
      phase: next,
      deadline: windowMs[next] ? now + windowMs[next] : null,
      ...changes,
    })
    if (['ready', 'complete', 'expired', 'declined'].includes(phase) && action === 'reading') {
      if (!Number.isFinite(value) || value < 0 || value > 100)
        throw new RangeError('Invalid reading')
      return move(value < lowThreshold ? 'alert' : 'ready', { level: value, kg: null })
    }
    if (phase === 'alert' && action === 'intercept') return move('call')
    if (phase === 'call' && action === 'decline') return move('declined')
    if (phase === 'call' && action === 'answer') return move('conversation')
    if (phase === 'conversation' && action === 'request') return move('quantity')
    if (phase === 'quantity' && action === 'order') {
      if (!Number.isFinite(value) || value <= 0 || value > capacity)
        throw new RangeError('Invalid quantity')
      return move('booked', { kg: value })
    }
    if (phase === 'booked' && action === 'dispatch') {
      return move('outbound', { inTransit: state.atStation, atStation: null })
    }
    if (phase === 'outbound' && action === 'swap') {
      return move('returning', {
        atHome: state.inTransit,
        inTransit: state.atHome,
        level: Math.round((100 * state.kg) / capacity),
      })
    }
    if (phase === 'returning' && action === 'checkin') {
      return move('complete', {
        atStation: state.inTransit,
        inTransit: null,
        completed: state.completed + 1,
      })
    }
    return state
  }
  return { start, step, scenario }
})()

if (typeof module !== 'undefined') module.exports = Refill
