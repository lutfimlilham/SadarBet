import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function Companion({ email }) {
  const [mine, setMine] = useState([])
  const [incoming, setIncoming] = useState([])
  const [summary, setSummary] = useState([])
  const [invite, setInvite] = useState('')

  async function load() {
    const a = await supabase.from('companion_links').select('*').order('created_at', { ascending: false })
    setMine((a.data ?? []).filter((l) => l.companion_email.toLowerCase() !== email.toLowerCase()))
    setIncoming((a.data ?? []).filter((l) => l.companion_email.toLowerCase() === email.toLowerCase()))
    const s = await supabase.rpc('companion_summary')
    setSummary(s.data ?? [])
  }
  useEffect(() => { load() }, [])

  async function send() {
    if (!invite.includes('@')) return
    const { error } = await supabase.from('companion_links').insert({ companion_email: invite.trim().toLowerCase() })
    if (error) alert(error.message); else { setInvite(''); load() }
  }
  const accept = async (id) => { await supabase.rpc('accept_companion_link', { link_id: id }); load() }
  const remove = async (id) => { await supabase.from('companion_links').delete().eq('id', id); load() }

  return (
    <section>
      <h3>Pendampingku</h3>
      <p className="muted small">Pendamping hanya melihat ringkasan (jumlah sesi dan hasil), bukan tujuan pribadi atau isi teks. Kamu bisa menghapus tautan kapan saja.</p>
      <input value={invite} onChange={(e) => setInvite(e.target.value)} placeholder="Email pendamping (teman/konselor)" />
      <button className="primary" onClick={send}>Undang</button>
      {mine.map((l) => <div className="row" key={l.id}><span>{l.companion_email}</span><span className="chip">{l.accepted ? 'aktif' : 'menunggu'}</span><button onClick={() => remove(l.id)}>Hapus</button></div>)}

      <h3>Aku mendampingi</h3>
      {incoming.length === 0 && <p className="muted small">Belum ada undangan.</p>}
      {incoming.map((l) => <div className="row" key={l.id}><span>Undangan #{l.id}</span>{l.accepted ? <span className="chip">aktif</span> : <button className="primary" onClick={() => accept(l.id)}>Terima</button>}</div>)}
      {summary.map((s) => (
        <div className="card" key={s.user_id}>
          <strong>{s.display_name}</strong>
          <p className="small">Sesi dorongan: {s.sessions} · bertahan: {s.bertahan} · terakhir: {s.last_at ? new Date(s.last_at).toLocaleDateString('id-ID') : '-'}</p>
        </div>
      ))}
    </section>
  )
}
