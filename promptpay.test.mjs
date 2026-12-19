import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseAmount,promptPay,crc16} from './src/promptpay.ts'
import {qrMatrix} from './src/qr.ts'

test('CRC-16 CCITT-FALSE check value',()=>assert.equal(crc16('123456789'),'29B1'))
test('sample mobile and THB 1.00, CRC cross-checked with binascii',()=>{
  const payload=promptPay('0812345678',100)
  assert.equal(payload,'00020101021229370016A00000067701011101130066812345678530376454041.005802TH630403CF')
  assert.equal(qrMatrix(payload).length,41)
})
test('invalid mobile numbers and amounts are rejected',()=>{
  for(const value of ['','-1','1e4','1.999',' 1','0','100000000','1,000']) assert.equal(parseAmount(value),0)
  for(const phone of ['','081234567','0212345678','08123456789','08123x5678'])assert.throws(()=>promptPay(phone,100))
  for(const minor of [0,-1,0.1,NaN,Infinity,10000000000])assert.throws(()=>promptPay('0812345678',minor))
})
test('satang and upper limit fit the encoder',()=>{
  assert.equal(parseAmount('0.01'),1)
  assert.equal(parseAmount('1.2'),120)
  assert.equal(qrMatrix(promptPay('0812345678',parseAmount('99999999.99'))).length,41)
})
