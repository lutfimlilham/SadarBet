import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { askAI } from '../lib/ai.js'
import { HELP_TEXT } from '../config.js'

const SECONDS = 300
export default function Urge({ profile }) {
  const [goal, setGoal] = useState(profile?.goal ?? '')
  const [amount, setAmount] = useState('')
  const [left, setLeft] = useState(null)
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState('')
  const timer = useRef(null)

  useEffect(() => () => clearInterval(timer.current), [])

  async function start() {
    setDone(''); setLeft(SECONDS)
    if (goal !== (profile?.goal ?? '')) await supabase.from('profiles').update({ goal }).eq('id', profile.id)
    timer.current = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    try { const r = await askAI('support', { goal }); setMsg(r.text) } catch { setMsg('Tarik napas pelan. Dorongan biasanya mereda dalam beberapa menit. Kamu tidak sendirian.') }
  }
  async function finish(outcome) {
    clearInterval(timer.current); setLeft(null)
    await supabase.from('urge_sessions').insert({ goal, outcome, amount_saved: Number(amount) || 0 })
    setDone(outcome === 'bertahan' ? 'Tercatat. Kamu berhasil menunda, itu langkah nyata.' : 'Tercatat. Hubungi pendamping atau layanan bantuan sekarang.')
  }
  const mm = left != null ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : ''
  return (
    <section>
      <h3>Mode dorongan</h3>
      <label>Tujuanku berhenti<input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="mis. melunasi utang, fokus skripsi" /></label>
      <label>Uang yang tertahan hari ini (Rp)<input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="50000" /></label>
      {left == null ? <button className="primary" onClick={start}>Aku ingin main — tunda 5 menit</button> : (
        <div className="card mid">
          <div className="big">{mm}</div>
          <p>{msg || 'Menyiapkan pesan…'}</p>
          <button className="primary" onClick={() => finish('bertahan')}>Aku bertahan</button>
          <button onClick={() => finish('hubungi_pendamping')}>Aku butuh bantuan</button>
        </div>
      )}
      {done && <p className="card ok">{done}</p>}
      <p className="muted small">{HELP_TEXT}</p>
    </section>
  )
}
