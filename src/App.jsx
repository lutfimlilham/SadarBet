import { useEffect, useState } from 'react'
import { supabase, configured } from './lib/supabase.js'
import { signInGoogle, signOut, listenDeepLink } from './lib/auth.js'
import Scan from './pages/Scan.jsx'
import Urge from './pages/Urge.jsx'
import Report from './pages/Report.jsx'
import Companion from './pages/Companion.jsx'
import Admin from './pages/Admin.jsx'

export default function App() {
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(null)
  const [tab, setTab] = useState('scan')
  const [reportDraft, setReportDraft] = useState('')

  useEffect(() => {
    listenDeepLink()
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return setProfile(null)
    supabase.from('profiles').select('*').eq('id', session.user.id).single().then(({ data }) => setProfile(data))
  }, [session])

  if (!configured) return <Shell><p className="warn">Variabel VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY belum diisi. Lihat README.</p></Shell>
  if (session === undefined) return <Shell><p>Memuat…</p></Shell>
  if (!session) return (
    <Shell>
      <h2>Lindungi dirimu dari promosi judi online</h2>
      <p>Saring pesan mencurigakan, tahan dorongan, dan laporkan konten ke kanal resmi.</p>
      <button className="primary" onClick={() => signInGoogle().catch((e) => alert(e.message))}>Masuk dengan Google</button>
      <p className="muted small">Teks yang kamu periksa diproses di perangkat. Hanya hasil (label dan skor) yang disimpan, kecuali kamu memilih melapor.</p>
    </Shell>
  )

  const tabs = [['scan', 'Periksa'], ['urge', 'Dorongan'], ['report', 'Lapor'], ['companion', 'Pendamping']]
  if (profile?.role === 'admin') tabs.push(['admin', 'Dashboard'])

  return (
    <Shell wide={tab === 'admin'} user={session.user} onSignOut={signOut}>
      <nav className="tabs">{tabs.map(([k, v]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{v}</button>)}</nav>
      {tab === 'scan' && <Scan onReport={(t) => { setReportDraft(t); setTab('report') }} />}
      {tab === 'urge' && <Urge profile={profile} />}
      {tab === 'report' && <Report draft={reportDraft} />}
      {tab === 'companion' && <Companion email={session.user.email} />}
      {tab === 'admin' && profile?.role === 'admin' && <Admin />}
    </Shell>
  )
}

function Shell({ children, user, onSignOut, wide }) {
  return (
    <div className={wide ? 'app wide' : 'app'}>
      <header><strong>🛡️ TamengJudol</strong>{user && <span className="muted small">{user.email} · <a href="#" onClick={(e) => { e.preventDefault(); onSignOut() }}>keluar</a></span>}</header>
      <main>{children}</main>
    </div>
  )
}
