import { orderRules, cancellationTerms, type OrderSnapshot } from './orderRules.ts'

export type Attempt = { id:string, order:string, amount:number, currency:string, started:number, expires:number }
type Request = ReturnType<typeof cancellationTerms> & { at:number, appointment:number, reason:string }
export type State = OrderSnapshot & {
  id:string, now:number, appointment:number, attempt?:Attempt, sequence:number,
  receipts:Attempt[], request?:Request, cancelled:boolean, refunded:number,
  pos:'waiting'|'failed'|'done', stock:'available'|'reserved'|'released'|'returned',
  history:string[]
}
export function initial(totalMinor=2500000): State {
  return {id:'F-1048', totalMinor, confirmedMinor:0, payment:'idle', delivery:'preparing',
    hold:false, now:Date.parse('2026-12-19T10:00+07:00'), appointment:Date.parse('2026-12-21T14:00+07:00'),
    sequence:0, receipts:[], cancelled:false, refunded:0, stock:'available', pos:'waiting', history:[]}
}
export const clock = (n:number) => new Date(n).toLocaleString('en-GB',{ timeZone:'Asia/Bangkok', day:'numeric', month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export const money = (n:number) => 'THB '+(n/100).toLocaleString('en-US',{minimumFractionDigits:2})
export type Action = {type:'start',deposit:boolean}|{type:'confirm',event:Attempt}|
  {type:'time',at:number}|{type:'cancel',reason:string}|{type:'dispatch'|'arrive'|'deliver'|'unpaid'|'approve'|'refund'|'posFail'|'posDone'|'report'|'returnStock'}|
  {type:'reset',total?:number}
export function update(s:State,a:Action):State {
  const r=orderRules(s)
  const log=(msg:string,patch:Partial<State>={}):State=>({...s,...patch,history:[clock(patch.now??s.now)+' · '+msg,...s.history]})
  switch(a.type){
    case 'reset': return initial(a.total)
    case 'start': {
      if(!r.canCollect || s.attempt || (a.deposit&&!r.canOfferDeposit)) return s
      const amount=a.deposit?r.depositMinor:r.balanceMinor
      const attempt={id:'P-'+(s.sequence+1),order:s.id,amount,currency:'THB',started:s.now,expires:s.now+10*60000}
      return log('Created '+attempt.id+' · '+money(amount),{sequence:s.sequence+1,attempt,payment:'pending'})
    }
    case 'time': {
      if(a.at<=s.now)return s
      const expired=s.attempt && a.at>=s.attempt.expires && s.payment==='pending'
      return log(expired?'QR expired. Check the original payment.':'Demo clock advanced',{now:a.at,payment:expired?'expired-unverified':s.payment})
    }
    case 'report':return s.attempt&&!s.hold?log('Customer reported payment. Awaiting owner review.'):s
    case 'confirm': {
      const e=a.event, p=s.attempt
      if(s.receipts.some(x=>x.id===e.id))return log('Duplicate ignored '+e.id)
      if(!p || e.order!==s.id || e.id!==p.id || e.amount!==p.amount || e.currency!=='THB')
        return log('Mismatch. Owner review required.',{payment:'review'})
      const confirmedMinor=s.confirmedMinor+p.amount
      return log('Owner confirmed '+p.id+' · '+money(p.amount)+(s.hold?' · Review refund':''),{
        confirmedMinor,receipts:[...s.receipts,p],attempt:undefined,payment:'idle',
        stock:s.hold?s.stock:'reserved'})
    }
    case 'unpaid':return s.attempt?log('No funds received for '+s.attempt.id,{attempt:undefined,payment:'verified-unpaid'}):s
    case 'dispatch':return r.canDispatch?log('Dispatched',{delivery:'in-transit'}):s
    case 'arrive':return !s.hold&&s.delivery==='in-transit'?log('Arrived at destination',{delivery:'arrived'}):s
    case 'deliver':return r.canHandOver?log('Order handed over',{delivery:'delivered',stock:'released'}):s
    case 'cancel': {
      if(s.hold||s.delivery==='delivered')return s
      const request={...cancellationTerms(s.appointment,s.now),at:s.now,appointment:s.appointment,reason:a.reason}
      return log('Received C-1048 · Delivery and collection paused',{request,hold:true})
    }
    case 'approve':return s.request&&!s.cancelled?log('Cancellation approved. Fee waived.',{cancelled:true}):s
    case 'refund':return s.cancelled&&!s.attempt&&s.confirmedMinor>s.refunded?
      log('Simulated refund recorded R-1048 · '+money(s.confirmedMinor-s.refunded),{refunded:s.confirmedMinor}):s
    case 'returnStock':return s.cancelled&&s.stock==='reserved'?log('Stock returned',{stock:'returned'}):s
    case 'posFail':case 'posDone':
      if(s.hold||s.pos==='done'||r.balanceMinor!==0||s.delivery!=='delivered')return s
      return a.type==='posFail'?log('POS failed. Do not charge again.',{pos:'failed'}):log('Recorded POS entry',{pos:'done'})
  }
}
