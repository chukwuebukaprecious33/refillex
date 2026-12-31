'use strict'

// Synthetic mass samples only. No device access or calibration assumptions.
function levelPercent(remainingGrams, capacityGrams) {
  if (!Number.isSafeInteger(capacityGrams) || capacityGrams < 1 ||
      !Number.isSafeInteger(remainingGrams) || remainingGrams < 0 ||
      remainingGrams > capacityGrams) {
    throw new RangeError('Expected a whole number of grams within the cylinder capacity')
  }
  // Preserve the low side of the boundary when a reading is just below it.
  return Number((BigInt(remainingGrams) * 100n) / BigInt(capacityGrams))
}

module.exports = { levelPercent }
