import type { Attempt } from './model.ts'

export function receiptText(p: Attempt) {
  const expiry = new Date(p.expires + 7 * 3600000).toISOString().slice(0, 16).replace('T', ' ')
  return [
    'DEMO ONLY - NO PAYMENT',
    'Order ' + p.order + ' / ' + p.id,
    'THB ' + (p.amount / 100).toFixed(2),
    'Demo expiry ' + expiry + ' ICT',
  ].join('\n')
}

// QR Model 2, version 6, medium error correction. ASCII byte mode, mask 0.
function multiply(a: number, b: number) {
  let value = 0
  while (b) {
    if (b & 1) value ^= a
    b >>= 1
    a = (a << 1) ^ (a & 128 ? 0x11d : 0)
  }
  return value
}

function parity(block: number[]) {
  let generator = [1]
  let root = 1
  for (let i = 0; i < 16; i++) {
    const next = [...generator, 0]
    generator.forEach((n, j) => { next[j + 1] ^= multiply(n, root) })
    generator = next
    root = multiply(root, 2)
  }
  const work = [...block, ...Array(16).fill(0)]
  for (let i = 0; i < block.length; i++) {
    const factor = work[i]
    generator.forEach((n, j) => { work[i + j] ^= multiply(n, factor) })
  }
  return work.slice(-16)
}

export function qrMatrix(text: string) {
  if (text.length > 106 || /[^\x20-\x7e\n]/.test(text)) throw Error('Expected a short ASCII reference')
  const bytes = [0x40 | (text.length >> 4)]
  let carry = text.length & 15
  for (const letter of text) {
    const n = letter.charCodeAt(0)
    bytes.push((carry << 4) | (n >> 4))
    carry = n & 15
  }
  bytes.push(carry << 4)
  for (let i = 0; bytes.length < 108; i++) bytes.push(i % 2 ? 17 : 236)
  const blocks = [0, 27, 54, 81].map(i => bytes.slice(i, i + 27))
  const words: number[] = []
  for (const group of [blocks, blocks.map(parity)]) {
    for (let i = 0; i < group[0].length; i++) {
      for (const block of group) words.push(block[i])
    }
  }

  const size = 41
  const cells = Array.from({length: size}, () => Array<number>(size).fill(-1))
  function target(x: number, y: number, radius: number) {
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        if (cells[y+j]?.[x+i] === undefined) continue
        const d = Math.max(Math.abs(i), Math.abs(j))
        cells[y+j][x+i] = Number(radius === 4 ? d !== 4 && d !== 2 : d !== 1)
      }
    }
  }
  target(3, 3, 4)
  target(37, 3, 4)
  target(3, 37, 4)
  target(34, 34, 2)
  for (let i = 8; i < 33; i++) cells[6][i] = cells[i][6] = 1 - i % 2
  // Masked format bits for level M, mask 0.
  for (let i = 0; i < 15; i++) {
    const bit = (0x5412 >> i) & 1
    cells[i < 6 ? i : i < 8 ? i + 1 : size - 15 + i][8] = bit
    cells[8][i < 8 ? size - 1 - i : i === 8 ? 7 : 14 - i] = bit
  }
  cells[size - 8][8] = 1
  let cursor = 0
  let up = true
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--
    for (let row = 0; row < size; row++) {
      const y = up ? size - 1 - row : row
      for (const x of [right, right - 1]) {
        if (cells[y][x] !== -1) continue
        const bit = (words[cursor >> 3] >> (7 - cursor % 8)) & 1
        cells[y][x] = bit ^ Number((x + y) % 2 === 0)
        cursor++
      }
    }
    up = !up
  }
  return cells
}
