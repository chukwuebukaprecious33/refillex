'use strict'

const byId = (id) => document.getElementById(id)
const { capacity, lowThreshold, quantities, reading, windowMs } = Refill.scenario
const cylinderNames = { A: 'A (yours)', B: 'B (station)' }
let state = Refill.start()
byId('intro').textContent =
  `See how a ${quantities[0]} kg refill works with a ${capacity} kg cylinder.`

function button(action, label, value, secondary = false) {
  const item = document.createElement('button')
  item.textContent = label
  if (secondary) item.className = 'secondary'
  item.onclick = () => {
    state = Refill.step(state, action, value)
    render()
  }
  byId('actions').append(item)
}

function render() {
  const { phase, kg, completed, level, atHome, atStation, inTransit } = state
  const cylinder = (id) => cylinderNames[id] ?? 'None'
  const screens = {
    ready: [
      'Customer',
      'Cooking at home',
      `Cylinder A belongs to you. Simulate a reading below ${lowThreshold}% to alert a nearby refill partner.`,
    ],
    alert: [
      'Station desk',
      'Low gas alert',
      `A ${capacity} kg cylinder is running low. The station has ${windowMs.alert / 1000} seconds to respond. Customer details stay hidden.`,
    ],
    call: [
      'Customer',
      'Private refill call',
      'A partner has responded. Answer to talk or decline to end the request.',
    ],
    conversation: [
      'Customer',
      'Would you like a refill?',
      'You decide whether to order. Answering the call alone does not create an order.',
    ],
    quantity: [
      'Customer',
      'How much gas today?',
      'Choose the amount you need. Both cylinders have the same 12.5 kg capacity.',
    ],
    booked: [
      'Station desk',
      kg + ' kg requested',
      'Simulate a confirmed payment and dispatch cylinder ' +
        atStation +
        ' with the selected quantity.',
    ],
    outbound: [
      'Driver',
      'Delivery in transit',
      'Cylinder ' +
        inTransit +
        ' is on its way. At the door the driver exchanges cylinders and transfers the tracker.',
    ],
    returning: [
      'Station desk',
      'Return in progress',
      'The driver has cylinder ' +
        inTransit +
        '. Confirm receipt only after it arrives at the station.',
    ],
    complete: [
      'Customer',
      atHome === 'A' ? 'Your original cylinder is home' : 'Your cylinder is at the station',
      atHome === 'A'
        ? 'The station has its own cylinder again. Both exchanges are recorded.'
        : 'Cylinder B is at home. Try a second refill to bring cylinder A back.',
    ],
    expired: [
      'Customer',
      'Response window closed',
      'The previous request has ended. You can send a fresh alert.',
    ],
    declined: [
      'Customer',
      'Call declined',
      'No order was created. Both cylinders remain where they were.',
    ],
  }
  const [role, title, detail] = screens[phase]
  const fields = {
    role,
    title,
    detail,
    home: cylinder(atHome),
    station: cylinder(atStation),
    driver: cylinder(inTransit),
    level: level + '%',
    trip: completed + ' of 2 exchanges complete',
    tracker: 'Tracker paired with cylinder ' + atHome,
  }
  for (const [id, value] of Object.entries(fields)) byId(id).textContent = value
  byId('gauge').value = level
  byId('actions').replaceChildren()
  document.body.dataset.phase = phase
  switch (phase) {
    case 'ready':
      button('reading', `Simulate ${reading}% gas`, reading)
      break
    case 'alert':
      button('intercept', 'Intercept & call')
      break
    case 'call':
      button('answer', 'Answer')
      button('decline', 'Decline', null, true)
      break
    case 'conversation':
      button('request', 'Yes, refill')
      break
    case 'quantity':
      for (const size of quantities) button('order', size + ' kg', size, size !== quantities[0])
      break
    case 'booked':
      button('dispatch', 'Simulate payment & dispatch')
      break
    case 'outbound':
      button('swap', 'Confirm cylinder exchange')
      break
    case 'returning':
      button('checkin', 'Check in the return')
      break
    case 'complete':
      if (completed === 1) button('reading', 'Try the second refill', reading)
      else byId('actions').append('Both cylinders are back with their owners.')
      break
    default:
      button('reading', 'Send another alert', reading)
  }
  tick()
}

function tick() {
  if (!state.deadline) {
    byId('timer').textContent = ''
    return
  }
  const remaining = state.deadline - Date.now()
  if (remaining <= 0) {
    state = Refill.step(state, 'expire')
    render()
    return
  }
  byId('timer').textContent = Math.ceil(remaining / 1000) + 's'
}
byId('reset').onclick = () => {
  state = Refill.start()
  render()
}
setInterval(tick, 250)
render()
