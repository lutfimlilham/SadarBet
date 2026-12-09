import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const STATUS = ['baru', 'ditinjau', 'diteruskan', 'selesai']
export default function Admin() {
  const [stats, setStats] = useState(null)
  const [daily, setDaily] = useState([])
  const [reports, setReports] = useState([])
  const load = async () => {
    setStats((await supabase.rpc('admin_stats')).data)
    setDaily((await supabase.rpc('admin_daily')).data ?? [])
    setReports((await supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(50)).data ?? [])
  }
  useEffect(() => { load() }, [])
  const setStatus = async (id, status) => { await supabase.from('reports').update({ status }).eq('id', id); load() }
  const max = Math.max(1, ...daily.map((d) => d.scans))
  return (
    <section>
      <h3>Dashboard (admin)</h3>
      {stats && <div className="grid">{[['Pengguna', stats.users], ['Pemeriksaan', stats.scans], ['Terindikasi judol', stats.flagged], ['Dibantu AI', stats.ai_assisted], ['Sesi dorongan', stats.urge_sessions], ['Laporan', stats.reports]].map(([k, v]) => <div className="stat" key={k}><div className="big">{v}</div><div className="small muted">{k}</div></div>)}</div>}
      <h4>Pemeriksaan 14 hari terakhir</h4>
      {daily.map((d) => <div className="bar" key={d.day}><span className="small">{d.day.slice(5)}</span><div style={{ width: `${(d.scans / max) * 100}%` }} /><span className="small">{d.flagged}/{d.scans}</span></div>)}
      <h4>Laporan masuk</h4>
      {reports.map((r) => <div className="row" key={r.id}><span>{(r.text || r.url).slice(0, 70)}</span><select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select></div>)}
    </section>
  )
}
