import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { loadModel, classify, decide } from '../lib/classifier.js'
import { askAI } from '../lib/ai.js'

const LABEL = { judol: ['Terindikasi promosi judol', 'bad'], aman: ['Tampak aman', 'ok'], tidak_pasti: ['Belum pasti', 'mid'] }

export default function Scan({ onReport }) {
  const [text, setText] = useState('')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)

  async function analyze() {
    if (!text.trim()) return
    setBusy(true)
    try {
      const m = await loadModel()
      const r = classify(text, m)
      let label = decide(r.p), source = 'model', ai = null
      if (label === 'tidak_pasti') {
        try { ai = await askAI('judge', { text: text.slice(0, 1000) }); if (ai?.label) { label = ai.label; source = 'model+ai' } } catch { /* offline: tetap 'belum pasti' */ }
      }
      setRes({ ...r, label, source, ai })
      await supabase.from('scans').insert({ label, prob: r.p, source, text_len: text.length })
    } finally { setBusy(false) }
  }

  const [name, cls] = res ? LABEL[res.label] ?? LABEL.tidak_pasti : []
  return (
    <section>
      <h3>Periksa pesan atau komentar</h3>
      <textarea rows="5" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tempel komentar, pesan, atau teks promosi yang mencurigakan…" />
      <button className="primary" disabled={busy} onClick={analyze}>{busy ? 'Memeriksa…' : 'Periksa'}</button>
      {res && (
        <div className={`card ${cls}`}>
          <strong>{name}</strong>
          <p className="small">Skor model: {(res.p * 100).toFixed(0)}% · sumber: {res.source === 'model' ? 'model di perangkat' : 'model + AI'}</p>
          {res.top.length > 0 && res.label !== 'aman' && <p className="small">Kata yang paling berpengaruh: {res.top.join(', ')}</p>}
          {res.ai?.alasan && <p className="small">Alasan AI: {res.ai.alasan}</p>}
          <p className="muted small">Hasil otomatis bisa keliru. Jangan klik tautan yang mencurigakan.</p>
          {res.label !== 'aman' && <button onClick={() => onReport(text)}>Laporkan ke kanal resmi</button>}
        </div>
      )}
    </section>
  )
}
