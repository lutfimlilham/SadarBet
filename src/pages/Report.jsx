import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { REPORT_URL } from '../config.js'

export default function Report({ draft }) {
  const [text, setText] = useState(draft || '')
  const [url, setUrl] = useState('')
  const [list, setList] = useState([])
  const load = () => supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(20).then(({ data }) => setList(data ?? []))
  useEffect(() => { load() }, [])

  async function submit() {
    if (!text.trim() && !url.trim()) return
    const { error } = await supabase.from('reports').insert({ text, url })
    if (error) return alert(error.message)
    setText(''); setUrl(''); load()
  }
  return (
    <section>
      <h3>Laporkan konten judol</h3>
      <textarea rows="4" value={text} onChange={(e) => setText(e.target.value)} placeholder="Teks promosi (opsional)" />
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Tautan atau akun (opsional)" />
      <button className="primary" onClick={submit}>Simpan laporan</button>
      <a className="btn" href={REPORT_URL} target="_blank" rel="noreferrer">Buka kanal resmi aduankonten.id</a>
      <p className="muted small">Laporan di sini adalah catatan pribadimu dan data untuk analisis. Pelaporan resmi tetap dilakukan lewat kanal pemerintah.</p>
      <h4>Laporanku</h4>
      {list.map((r) => <div className="row" key={r.id}><span>{(r.text || r.url).slice(0, 60)}</span><span className="chip">{r.status}</span></div>)}
    </section>
  )
}
