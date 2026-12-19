// Simulation only. All amounts are integer satang, including agreed delivery fees.
export type OrderSnapshot = {
  totalMinor: number
  confirmedMinor: number
  payment: 'idle' | 'pending' | 'expired-unverified' | 'verified-unpaid' | 'review'
  delivery: 'preparing' | 'in-transit' | 'arrived' | 'delivered'
  hold: boolean
}

export function orderRules(order: OrderSnapshot) {
  const { totalMinor, confirmedMinor, delivery, payment, hold } = order
  if (!Number.isSafeInteger(totalMinor) || totalMinor <= 0 ||
      !Number.isSafeInteger(confirmedMinor) || confirmedMinor < 0 ||
      confirmedMinor > totalMinor) {
    throw new RangeError('Review the order and confirmed amounts before proceeding.')
  }

  // 30% of the net total, rounded half up. Reject sub-satang deposits.
  const depositMinor = Number((BigInt(totalMinor) * 3n + 5n) / 10n)
  const balanceMinor = totalMinor - confirmedMinor
  const open = !hold && delivery !== 'delivered'
  const settledAttempt = payment === 'idle' || payment === 'verified-unpaid'
  const canCollect = open && settledAttempt && balanceMinor > 0
  const depositMet = depositMinor > 0 && confirmedMinor >= depositMinor

  return {
    depositMinor,
    balanceMinor,
    canOfferDeposit: canCollect && confirmedMinor === 0 && depositMinor > 0,
    canCollect,
    // A pending balance blocks handover. A discrepancy also blocks departure.
    canDispatch: open && delivery === 'preparing' && depositMet && payment !== 'review',
    canHandOver: open && delivery === 'arrived' && settledAttempt && balanceMinor === 0,
  }
}

// Supply the original appointment and the time the request was received.
// Epoch milliseconds make the 24-hour boundary independent of browser timezone.
export function cancellationTerms(appointmentMs: number, receivedMs: number) {
  if (![appointmentMs, receivedMs].every(t => Number.isSafeInteger(t) &&
      Number.isFinite(new Date(t).getTime()))) {
    throw new RangeError('Both timestamps are required.')
  }
  const onTime = appointmentMs - receivedMs >= 86_400_000
  return { hold: true, feeMinor: onTime ? 0 : null, onTime } as const
}
