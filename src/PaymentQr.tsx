import { useMemo } from 'react'
import type { Attempt } from './model'
import { receiptText } from './qr'

import {makePng} from './png'
export function PaymentQr({attempt}: {attempt: Attempt}) {
  const lan = /^http:\/\/(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(location.origin) && location.port==='4188'
  const text = lan ? location.origin + '/#demo/' + attempt.id + '/' + attempt.amount : receiptText(attempt)
  const src = useMemo(() => makePng(text), [text])
  if (!src) return <p>QR unavailable. Use reference {attempt.id}.</p>
  return <div className="qr">
    <img src={src} alt={'Demo QR for order ' + attempt.order + ', reference ' + attempt.id} />
    <b>{lan?'Scan to open mobile checkout':'Scan to view payment details'}</b>
    <p>{lan?'Use your camera on the same Wi-Fi. Simulation only.':'Read-only text QR. For a mobile demo, run the local sharing script.'}</p>
    <a href={src} download={attempt.order + '-' + attempt.id + '.png'}>Save QR as PNG</a>
  </div>
}
