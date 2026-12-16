import React, { useState } from 'react';
import { debit, initialLedger } from './retry.js';
const key = 'mwz-demo-001';
export default function Demo({ t }) {
  const [ledger, setLedger] = useState(initialLedger);
  const [step, setStep] = useState(0);
  const d = t.demo;
  function send() { if (step !== 0) return; setLedger(current => debit(current, key, 10000)); setStep(1); }
  function retry() { if (step !== 1) return; setLedger(current => debit(current, key, 10000)); setStep(2); }
  return <section className="demo" id="demo" aria-labelledby="demo-title">
    <div className="demo-text"><h3 id="demo-title">{d.title}</h3><p className="demo-line">{d.eyebrow}</p><p>{d.intro}</p><p>{d.explanation}</p><p className="demo-badge">{d.badge}</p></div>
    <div className="demo-console">
      <span className="balance-label">{d.balance}</span>
      <strong className="balance-number"><bdi>{(ledger.balance / 100).toLocaleString('en-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</bdi> <small>{d.amount}</small></strong>
      <div className="storage"><span>{d.stored}</span><code data-testid="stored-balance">{ledger.balance}</code></div>
      <div className="storage"><span>{d.key}</span><code>{key}</code></div>
      {/* One receipt, however many times the request is sent: the retry goes over the same line. */}
      <div className={'receipt' + (step ? ' signed' : '')}><span>{d.receipt}</span>
        <svg viewBox="0 0 300 70" aria-hidden="true"><path pathLength="1" d="M8 46C20 20 32 10 36 18S22 58 30 58 48 22 56 22 50 54 60 54 72 28 82 30 78 52 90 50 98 18 110 14 108 56 120 54 130 34 142 34 140 52 152 50 160 30 172 32 170 54 184 50C206 42 232 40 292 44" /></svg>
      </div>
      <div className="demo-controls"><button className="button" data-trace disabled={step !== 0} onClick={send}>{d.send}</button><button className="button secondary" data-trace disabled={step !== 1} onClick={retry}>{d.retry}</button></div>
      <p className="status" role="status" aria-live="polite">{step === 0 ? d.ready : step === 1 ? d.sent : d.replayed}</p>
      <button className="text-button" onClick={() => { setLedger(initialLedger()); setStep(0); }}>{d.reset}</button>
    </div>
  </section>;
}
