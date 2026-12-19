import {qrMatrix} from './qr'

export function makePng(text: string) {
  const cells = qrMatrix(text)
  const canvas = document.createElement('canvas')
  const scale = 12
  const margin = 4
  canvas.width = canvas.height = (cells.length + 2 * margin) * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#000'
  cells.forEach((row, y) => row.forEach((dark, x) => {
    if (dark) ctx.fillRect((x + margin) * scale, (y + margin) * scale, scale, scale)
  }))
  return canvas.toDataURL('image/png')
}

