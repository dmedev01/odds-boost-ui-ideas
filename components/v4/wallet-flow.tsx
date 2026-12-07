'use client'

import { useState } from 'react'
import { DefinitionRows, Field, Notice, Panel, Steps, TextInput } from './ui-states'
import { cn } from '@/lib/utils'
import { percent, transferBreakdown } from '@/lib/payout'

const deposits = ['MTN MoMo', 'Orange Money', 'Paytus', 'Card', 'Voucher'] as const
const withdrawals = ['Mobile money', 'Bank transfer'] as const
const money = (n: number) => `${n.toLocaleString('en-US')} FCFA`
const action = 'min-h-11 rounded-lg bg-primary px-4 font-bold text-primary-foreground'
const secondary = 'min-h-11 rounded-lg bg-surface-2 px-3 text-sm font-bold text-foreground ring-1 ring-border'

export function WalletFlow({ flow }: { flow: 'deposit' | 'withdraw' }) {
  const deposit = flow === 'deposit'
  const methods = deposit ? deposits : withdrawals
  const [method, setMethod] = useState<string>(methods[0])
  const [stage, setStage] = useState<'details' | 'review' | 'pending' | 'done'>('details')
  const [amount, setAmount] = useState('5000')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const total = Number(amount)
  const transfer = transferBreakdown(total, method)
  const minimum = deposit ? 200 : 1000
  const maximum = deposit ? 1000000 : 9800
  const otp = method === 'Paytus' || method === 'Mobile money'
  const destination = method === 'Bank transfer' ? 'Demo bank · ending 6789' : ['Card', 'Voucher'].includes(method) ? `${method} sample` : 'Demo mobile · ending 56'
  const title = deposit ? 'Deposit' : 'Withdraw'
  function reset() { setCode(''); setError(''); setStage('details') }
  function advance(e: React.FormEvent) {
    e.preventDefault()
    if (stage === 'details' && (!/^\d+$/.test(amount) || !Number.isSafeInteger(total) || total < minimum || total > maximum)) {
      setError(`Enter a whole amount from ${money(minimum)} to ${money(maximum)}.`); return
    }
    if (stage === 'review' && otp && code !== '123456') { setError('For this preview, enter 123456.'); return }
    setError(''); setStage(stage === 'details' ? 'review' : stage === 'review' && deposit ? 'pending' : 'done')
  }
  return <Panel title={title} description="Interactive preview. No money moves and your account balance stays the same.">
    <Steps steps={['Details', 'Review', 'Result']} current={stage === 'details' ? 0 : stage === 'review' ? 1 : 2} />
    <form onSubmit={advance} className="flex flex-col gap-4">
      {stage === 'details' ? <>
        <fieldset><legend className="mb-2 text-sm font-bold">{deposit ? 'Payment method' : 'Payout method'}</legend>
          <div className="flex flex-wrap gap-2">{methods.map(m => <button type="button" key={m} aria-pressed={method === m} className={cn(secondary, method === m && 'bg-brand ring-primary')} onClick={() => {setMethod(m); setError('')}}>{m}</button>)}</div>
        </fieldset>
        <Field label="Amount (FCFA)" hint={deposit ? 'Minimum 200 · Maximum 1,000,000' : 'Demo withdrawable balance: 9,800 FCFA. Minimum payout: 1,000.'} error={error}>
          <TextInput inputMode="numeric" value={amount} invalid={!!error} onChange={e => {setAmount(e.target.value); setError('')}} />
        </Field>
        <div className="flex flex-wrap gap-2" aria-label="Quick amounts">{(deposit ? [1000,5000,10000,25000] : [1000,2500,5000,9800]).map(n => <button type="button" key={n} className={secondary} onClick={() => {setAmount(String(n)); setError('')}}>{money(n)}</button>)}</div>
        <button className={action}>Review {deposit ? 'deposit' : 'withdrawal'}</button>
      </> : stage === 'review' ? <>
        <DefinitionRows rows={[
          [deposit ? 'You pay' : 'Taken from your balance', money(total)],
          [transfer.rate ? `Mobile money tax (${percent(transfer.rate)})` : 'Tax and fees', transfer.tax ? `−${money(transfer.tax)}` : 'None'],
          [deposit ? 'Added to your balance' : `You receive on ${method}`, money(transfer.net)],
          ['Method', method],
          ['Sample account', destination],
        ]} />
        {transfer.rate > 0 && <p className="text-xs leading-relaxed text-muted-foreground">If your operator charges its own fee, it shows on your phone before you approve. We never take anything after you confirm.</p>}
        {otp && <Field label="Demo confirmation code" hint="Use 123456. No SMS is sent." error={error}><TextInput inputMode="numeric" autoComplete="off" maxLength={6} value={code} invalid={!!error} onChange={e => {setCode(e.target.value); setError('')}} /></Field>}
        <button className={action}>Confirm preview</button><button type="button" className={secondary} onClick={reset}>Edit details</button>
      </> : stage === 'pending' ? <>
        <Notice title="Deposit pending (preview)">{money(total)} via {method}. No payment request has been sent.</Notice>
        <button className={action}>Show credited state</button><button type="button" className={secondary} onClick={reset}>Cancel preview</button>
      </> : <>
        <Notice tone="success" title={deposit ? 'Deposit credited (preview)' : 'Withdrawal submitted (preview)'}>{money(total)} via {method}. No transaction has been recorded.</Notice>
        <button type="button" className={secondary} onClick={reset}>Start another preview</button>
      </>}
    </form>
  </Panel>
}
