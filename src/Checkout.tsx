import {useState} from 'react'
import {money} from './model'
import {parseAmount, promptPay} from './promptpay'
import {makePng} from './png'

export function Receive({close}: {close:()=>void}) {
  const [mobile,setMobile]=useState('')
  const [amount,setAmount]=useState('')
  const [confirmed,setConfirmed]=useState(false)
  const [png,setPng]=useState<string|null>(null)
  const [error,setError]=useState(false)
  const minor=parseAmount(amount)
  const valid=/^0[689][0-9]{8}$/.test(mobile) && minor>0
  return <main className="checkout">
    <button onClick={close}>← Back to simulation</button>
    <article className="live">
      <strong>REAL MONEY · PROMPTPAY</strong>
      <h1>Receive money</h1>
      {!png ? <form autoComplete="off" onSubmit={e=>{
        e.preventDefault()
        if(!valid||!confirmed)return
        const image=makePng(promptPay(mobile,minor))
        setPng(image)
        setError(!image)
      }}>
        <p>Separate from the sample order. Use only your own registered Thai mobile number. Anyone who scans the QR can read it.</p>
        <label>PromptPay mobile number
          <input autoComplete="off" inputMode="tel" placeholder="08X XXX XXXX" value={mobile}
           onChange={e=>{setMobile(e.target.value.replace(/[ -]/g,''));setConfirmed(false)}}/>
        </label>
        {mobile&&!/^0[689][0-9]{8}$/.test(mobile)&&<p>Enter 10 digits starting with 06, 08 or 09.</p>}
        <label>Amount to receive (THB)
          <input autoComplete="off" inputMode="decimal" placeholder="0.00" value={amount}
            onChange={e=>{setAmount(e.target.value);setConfirmed(false)}}/>
        </label>
        {amount&&!minor&&<p>Enter a positive amount up to 99,999,999.99, without commas.</p>}
        <label className="consent"><input type="checkbox" checked={confirmed} disabled={!valid} onChange={e=>setConfirmed(e.target.checked)}/>
          <span>I checked the recipient number and amount. This QR can initiate a real transfer.</span>
        </label>
        <button className="primary" disabled={!valid||!confirmed}>Generate live QR{valid?' · '+money(minor):''}</button>
        {error&&<p role="alert">Unable to render QR on this browser.</p>}
      </form> : <>
        <h2>{money(minor)}</h2>
        <p>Recipient mobile ending in {mobile.slice(-4)} · Registration unverified</p>
        <div className="qr"><img src={png} alt="Real PromptPay transfer QR"/>
          <b>Scan in a Thai banking app</b>
          <p>Check the recipient name and amount in the bank app before confirming. Do not pay twice.</p>
          <a download="PromptPay-REAL.png" href={png}>Save real QR as PNG</a>
        </div>
        <div className="notice">No bank status is available here. Check the receiving account directly. Closing this screen cannot revoke saved copies.</div>
        <button className="wide" onClick={()=>{setPng(null);setConfirmed(false);setMobile('');setAmount('')}}>Clear payment details</button>
      </>}
    </article>
    <p>Generated locally. This app does not store your number or submit it to a payment service.</p>
  </main>
}

export function MobileDemo(){
  const [reported,setReported]=useState(false)
  const match=/^#demo\/(P-[1-9]\d{0,8})\/([1-9]\d{0,9})$/.exec(location.hash)
  return <main className="checkout"><article>
    <small>DEMO / SIMULATION ONLY</small>
    <h1>Mobile checkout</h1>
    {match?<><p>Order F-1048 · {match[1]} · Oak dining set</p>
      <h2>{money(Number(match[2]))}</h2>
      <p>This is a snapshot. No money moves and the merchant screen is not updated.</p>
      {reported?<div className="notice">Simulated payment submitted. Return to the merchant demo to practice verification.</div>:
      <button className="primary" onClick={()=>setReported(true)}>Simulate payment</button>}
    </>:<p>Invalid demo link. Scan the current order again.</p>}
  </article></main>
}
