import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,update} from './src/model.ts'
import {orderRules} from './src/orderRules.ts'
const act=(s,type,extra={})=>update(s,{type,...extra})
const pay=(s,deposit=false)=>act(s,'start',{deposit})
const confirm=s=>act(s,'confirm',{event:s.attempt})
const deposit=confirm(pay(initial(),true))
const atDoor=act(act(deposit,'dispatch'),'arrive')
const paid=confirm(pay(atDoor))
const cancel=(s,minutes)=>act(act(s,'time',{at:s.appointment-minutes*60000}),'cancel',{reason:''})
test('30 percent deposit allows departure only',()=>{
 assert.equal(deposit.confirmedMinor,750000)
 assert.equal(orderRules(deposit).balanceMinor,1750000)
 assert.equal(atDoor.delivery,'arrived')
 assert.equal(act(atDoor,'deliver'),atDoor)
})
test('balance opens handover only once',()=>{
 const delivered=act(paid,'deliver')
 assert.equal(delivered.delivery,'delivered')
 assert.equal(act(delivered,'deliver'),delivered)
})
test('early balance blocks a second charge',()=>{
 const early=act(act(confirm(pay(deposit)),'dispatch'),'arrive')
 assert.equal(pay(early),early)
 assert.equal(orderRules(early).canHandOver,true)
})
test('pending and expiry both lock retry until verified unpaid',()=>{
 const a=pay(atDoor), b=act(a,'time',{at:a.now+360000}), c=act(b,'time',{at:a.attempt.expires})
 assert.equal(pay(b),b)
 assert.equal(act(b,'deliver'),b)
 assert.equal(c.payment,'expired-unverified')
 assert.equal(pay(c),c)
 assert.notEqual(pay(act(c,'unpaid')).attempt.id,c.attempt.id)
 assert.equal(confirm(c).confirmedMinor,2500000)
})
test('duplicate events do not change totals',()=>{
 const again=act(paid,'confirm',{event:paid.receipts[1]})
 assert.equal(again.confirmedMinor,2500000)
 assert.equal(again.receipts.length,2)
})
test('wrong order, attempt, amount or currency blocks departure',()=>{
 const a=pay(deposit)
 for(const changes of [{id:'unknown'},{order:'wrong'},{amount:100},{currency:'USD'}]){
  const b=act(a,'confirm',{event:{...a.attempt,...changes}})
  assert.equal(b.payment,'review')
  assert.equal(b.confirmedMinor,750000)
  assert.equal(act(b,'dispatch'),b)
 }
})
test('exactly 24 hours, no feedback, delayed review',()=>{
 const c=cancel(deposit,1440)
 assert.equal(c.request.reason,'')
 assert.equal(act(c,'dispatch'),c)
 assert.equal(pay(c),c)
 const late=act(act(c,'time',{at:c.appointment+60000}),'approve')
 assert.equal(late.request.feeMinor,0)
 assert.equal(late.refunded,0)
 assert.equal(act(late,'refund').refunded,750000)
})
test('23h59m needs a decision',()=>assert.equal(cancel(deposit,1439).request.feeMinor,null))
test('late confirmation goes to refund review',()=>{
 const a=act(cancel(pay(deposit),1440),'approve')
 const b=confirm(a)
 assert.equal(act(b,'dispatch'),b)
 assert.equal(act(b,'refund').refunded,2500000)
 assert.equal(act(b,'returnStock').stock,'returned')
})
test('POS failure does not reopen checkout',()=>{
 const a=act(act(paid,'deliver'),'posFail')
 assert.equal(a.pos,'failed')
 assert.equal(pay(a),a)
 assert.equal(orderRules(a).balanceMinor,0)
})
test('full payment up front',()=>assert.equal(confirm(pay(initial())).confirmedMinor,2500000))
