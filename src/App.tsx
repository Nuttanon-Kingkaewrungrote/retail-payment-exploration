import {Receive, MobileDemo} from './Checkout'
import { PaymentQr } from './PaymentQr'
import {useReducer,useState} from 'react'
import {initial,update,money,clock} from './model'
import {orderRules} from './orderRules'
import {Icon} from './Icon'
import oak from './assets/oak.jpg?inline'
import './App.css'

const steps=['Preparing','In transit','Arrived','Delivered']
const roles=['Merchant','Customer','Delivery'] as const
export default function App(){
 const [deposit,setDeposit]=useState(true)
 const [edit,setEdit]=useState(false)
 const [reportId,setReportId]=useState('')
 const [live,setLive]=useState(false)
 const [s,send]=useReducer(update,undefined,()=>initial())
 const [role,setRole]=useState(0)
 const [reason,setReason]=useState('')
 const [access,setAccess]=useState(false)
 const [amount,setAmount]=useState('25000')
 const r=orderRules(s),p=s.attempt,c=s.request,last=s.receipts.at(-1)
 const stage=['preparing','in-transit','arrived','delivered'].indexOf(s.delivery)
 const shop=role===0, customer=role===1, driver=role===2
 const expired=p&&p.expires<=s.now
 const locked=customer&&!access
 const reset=(total=2500000)=>{send({type:'reset',total});setRole(0);setEdit(false);setReportId('');setDeposit(true);setReason('');setAccess(false);setAmount(String(total/100))}
 const hint=c?s.cancelled?'Cancelled':'Delivery on hold':stage===3?'Delivered':s.payment==='review'?'Needs review':p?'Awaiting confirmation':r.balanceMinor===0?'Paid in full':s.confirmedMinor?'Deposit received':'Awaiting payment'
 const local = location.protocol==='file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 const planDeposit = r.canOfferDeposit && deposit
 const collect = planDeposit ? r.depositMinor : r.balanceMinor
 const deliveryReady = stage===0 ? r.canDispatch : stage===1 || r.canHandOver
 const next = c ? 'Delivery and collection are on hold.'
   : stage===3 ? s.pos==='done'?'Delivery and POS recording complete.':shop?'Check the POS record below.':'The customer has received the order.'
   : s.payment==='review'?'Payment details differ. Ask the owner to verify the original transfer.'
   : r.canHandOver?'Payment complete. The driver can hand over the order.'
   : stage===2?'Confirm the remaining payment before handover.'
   : stage===1?'Mark the order as arrived when you reach the customer.'
   : r.canDispatch?'Ready to dispatch. Check the balance again on arrival.'
   : 'Confirm the deposit or full payment before dispatch.'
 const stageIcons = ['box','Delivery','pin','check'] as const
 if(location.hash.startsWith('#demo/'))return <MobileDemo/>
 if(local && live)return <Receive close={()=>setLive(false)}/>
 return <>
  <header><div className="wrap mast">
    <div className="brand">Demo</div>
    <nav aria-label="View as">{roles.map((x,i)=><button key={x} aria-pressed={i===role} onClick={()=>{setRole(i);setEdit(false)}}><Icon name={x}/>{x}</button>)}</nav>
    <div className="utilities"><span className="demo">Simulation</span><button className="plain" onClick={()=>{if(!s.history.length || window.confirm('Clear this demo order and its payment history?'))reset()}}><Icon name="reset"/>Reset demo</button></div>
  </div></header>
  <main className="wrap">
  {locked?<article className="gate"><Icon name="lock"/><h1>View your order</h1><p>Try the customer link and verification step without sending an SMS or using personal data.</p><button className="primary" onClick={()=>setAccess(true)}>Simulate verification <Icon name="arrow"/></button></article>:<>
    <div className="top row">
      <div className="title"><h1>Order #{s.id}</h1><span role="status" className={'status '+(c||s.payment==='review'?'danger':p||!s.confirmedMinor?'waiting':'paid')}>{hint}</span></div>
      <div className="tools"><span><Icon name="clock"/>{clock(s.now)} ICT</span>
      <button aria-expanded={edit} onClick={()=>setEdit(!edit)}><Icon name="tune"/>Demo controls</button></div>
    </div>
    {edit&&<article className="controls">
      <h2>Advance the demo clock</h2><div className="actions">{p&&<button onClick={()=>send({type:'time',at:s.now+360000})}>+6 min</button>}
 {[[86400000,'24h before delivery'],[86340000,'23h 59m before delivery'],[-3600000,'After scheduled delivery']].map(([ms,label])=><button key={label} disabled={s.appointment-Number(ms)<=s.now} onClick={()=>send({type:'time',at:s.appointment-Number(ms)})}>{label}</button>)} {shop&&last&&<button onClick={()=>send({type:'confirm',event:last})}>Replay success for {last.id}</button>}
 </div>
      {shop&&s.sequence===0&&!c&&<form onSubmit={e=>{e.preventDefault();reset(Math.round(Number(amount)*100))}}>
        <label>Order total including delivery (THB)<input type="number" min="1" max="99999999" step=".01" required value={amount} onChange={e=>setAmount(e.target.value)}/></label>
        <button>Apply total</button></form>}
    </article>}
    <div className={'grid '+(driver?'driver':'')}>
      <article className="product">
        <img className="oak" src={oak} alt="Natural oak table and four chairs in a sunlit dining room"/>
        <div className="row item"><div><h2>Oak dining set</h2><p>Natural oak · 1 table, 4 chairs</p></div><div className="price"><b>{money(s.totalMinor)}</b><p>1 set · Delivery included</p></div></div>
      </article>
      <article className="payment">
        <div className="hero">
          <span>{s.hold?'Refund outstanding':'Balance due'}</span>
          <div className="big">{money(s.hold?s.confirmedMinor-s.refunded:r.balanceMinor)}</div>
          <div className="track"><div style={{width:100*s.confirmedMinor/s.totalMinor+'%'}}/></div>
          <div className="row"><span>Paid {money(s.confirmedMinor)}</span><span>Total {money(s.totalMinor)}</span></div>
        </div>
        <div className="paybody">
          <h2>{c?'Cancellation C-1048':p?'Payment '+p.id:r.canOfferDeposit?'Payment options':r.balanceMinor?'Remaining payment':'Payment summary'}</h2>
          {c&&<><p>Requested {clock(c.at)} ICT<br/>{c.onTime?'On time · Fee 0 THB':s.cancelled?'Fee waived by owner':'Late request · Owner review required'}</p>
 {c.reason&&!driver&&<p>{c.reason}</p>}<p>Refunded {money(s.refunded)} · {s.stock==='returned'?'Restocked':s.stock==='reserved'?'Stock reserved':'No stock reserved'}</p>
 {shop&&!s.cancelled&&<button className="primary" onClick={()=>send({type:'approve'})}>Approve and waive fee</button>}
 {shop&&s.cancelled&&s.refunded<s.confirmedMinor&&<button disabled={!!p} onClick={()=>send({type:'refund'})}>Record simulated refund</button>}
 {shop&&s.cancelled&&s.stock==='reserved'&&<button onClick={()=>send({type:'returnStock'})}>Return to stock</button>}</>}
 
          {r.canCollect&&<>
            {r.canOfferDeposit?<div className="choices" role="radiogroup" aria-label="Amount to collect">
              {[true,false].map(d=><label key={String(d)} className={deposit===d?'selected':''}>
                <input type="radio" name="plan" checked={deposit===d} onChange={()=>setDeposit(d)}/>
                <span>{d?'30% deposit':'Full payment'}</span><b>{money(d?r.depositMinor:r.balanceMinor)}</b>
              </label>)}
            </div>:<p>We recommend paying the balance when your order arrives.</p>}
            <button className="primary" onClick={()=>send({type:'start',deposit:planDeposit})}><Icon name="qr"/>Generate QR · {money(collect)}</button>
            <p className="caption">{planDeposit?money(r.balanceMinor-collect)+' remaining after confirmation.':'No balance will remain after confirmation.'}</p>
          </>}
          {p&&<div className="notice" role="status">{c?'Check the outstanding transfer before closing this order.':s.payment==='review'?'Mismatch detected. Verify the original reference before confirming.':'Awaiting confirmation. Do not pay again.'}</div>}
          {p&&<><h3>{money(p.amount)}</h3>
 {!expired&&!c&&s.payment!=='review'&&<PaymentQr attempt={p}/>}
 {!c&&s.payment!=='review'&&<p>{expired?'QR expired. Verify the original payment before retrying.':'Expires '+clock(p.expires)+'  ICT'}</p>}
 {s.now-p.started>300000&&<div className="notice">Over 5 minutes. Ask the owner to check reference {p.id}</div>}
 {shop?<><button className="primary" onClick={()=>send({type:'confirm',event:p})}>{c?'Record incoming funds for review':s.payment==='review'?'Confirm after manual review':'Confirm matching payment'}</button>
 <div className="actions"><button onClick={()=>send({type:'unpaid'})}>Confirm no funds received</button><button onClick={()=>send({type:'confirm',event:{...p,amount:p.amount+100}})}>Simulate mismatch</button></div></>:!c&&<><p>Awaiting confirmation in the Merchant view.</p>{customer&&!expired&&s.payment!=='review'&&<button disabled={reportId===p.id} onClick={()=>{setReportId(p.id);send({type:'report'})}}>{reportId===p.id?'Reported · awaiting review':'Report payment'}</button>}</>}</>}
 
          {s.receipts.map(x=><div key={x.id} className="receipt row"><span><Icon name="check"/>{x.id} confirmed</span><b>{money(x.amount)}</b></div>)}
          {shop&&r.canDispatch&&<button className="wide" onClick={()=>setRole(2)}>Switch to delivery <Icon name="arrow"/></button>}
          {shop&&stage===3&&<><h3>POS · {s.pos==='done'?'Recorded':s.pos==='failed'?'Failed. Do not charge again.':'Pending'}</h3>{s.pos!=='done'&&<div className="actions"><button onClick={()=>send({type:'posDone'})}>Record in POS</button><button onClick={()=>send({type:'posFail'})}>Simulate POS failure</button></div>}</>}
 
          {customer&&!c&&stage<3&&<details><summary>Request cancellation</summary><p>Requests received at least 24 hours before delivery are free of charge. The owner reviews later requests.</p><input aria-label="Reason" placeholder="Reason (optional)" value={reason} onChange={e=>setReason(e.target.value)}/><button onClick={()=>send({type:'cancel',reason})}>Submit cancellation request</button></details>}
 
        </div>
      </article>
      <article className="shipping">
        <div className="row"><h2>Delivery</h2><span className="date"><Icon name="calendar"/>{clock(s.appointment)} ICT</span></div>
        <ol>{steps.map((x,i)=><li key={x} aria-current={i===stage?'step':undefined} className={i<=stage?'done':''}><i><Icon name={i<stage?'check':stageIcons[i]}/></i>{x}</li>)}</ol>
        <div className="notice"><Icon name="info"/>{next}</div>
        {driver&&!s.hold&&stage<3&&<button className="primary" disabled={!deliveryReady} onClick={()=>send({type:stage===0?'dispatch':stage===1?'arrive':'deliver'})}>{['Dispatch order','Mark as arrived','Confirm handover'][stage]}<Icon name="arrow"/></button>}
        {shop&&stage>0&&stage<3&&!c&&<button className="wide" onClick={()=>setRole(2)}>Switch to delivery <Icon name="arrow"/></button>}
      </article>
      <details className="history" open={s.history.length>0}><summary><Icon name="activity"/>Order activity <span>{s.history.length}</span></summary>
        {s.history.length===0?<p>No changes yet.</p>:s.history.map((h,i)=><div key={i}><time>{h.split(' · ')[0]}</time>{h.split(' · ').slice(1).join(' · ')}</div>)}
      </details>
    </div>
  </>}
  <footer className="row"><span>Demo data stays in this tab. Refresh to reset.</span>
   {local&&shop&&<button className="receive" onClick={()=>{setLive(true);window.scrollTo(0,0)}}><Icon name="lock"/>Receive via PromptPay · Real money <Icon name="arrow"/></button>}
  </footer>
  </main>
 </>
}
