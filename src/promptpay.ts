// Thai QR Tag 29: mobile proxy, THB, specified amount. No bank connection.
function field(id: string, value: string) {
  return id + String(value.length).padStart(2, '0') + value
}

export function crc16(text: string) {
  let crc = 0xffff
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8
    for (let i = 0; i < 8; i++) {
      crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function parseAmount(input: string) {
  if (!/^(0|[1-9][0-9]{0,7})(?:\.[0-9]{1,2})?$/.test(input)) return 0
  const [whole, fraction = ''] = input.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

export function promptPay(mobile: string, minor: number) {
  if (!/^0[689][0-9]{8}$/.test(mobile)) throw Error('Invalid Thai mobile number')
  if (!Number.isSafeInteger(minor) || minor < 1 || minor > 9999999999) throw Error('Invalid amount')
  const proxy = field('00', 'A000000677010111') + field('01', '0066' + mobile.slice(1))
  const amount = Math.floor(minor / 100) + '.' + String(minor % 100).padStart(2, '0')
  const body = '000201010212' + field('29', proxy) + '5303764' + field('54', amount) + '5802TH6304'
  return body + crc16(body)
}
