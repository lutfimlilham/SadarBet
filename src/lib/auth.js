import { Capacitor } from '@capacitor/core'
import { Browser } from '@capacitor/browser'
import { App as CapApp } from '@capacitor/app'
import { supabase } from './supabase.js'

const NATIVE_REDIRECT = 'app.tamengjudol://login-callback'

export async function signInGoogle() {
  if (Capacitor.isNativePlatform()) {
    // Google memblokir login di WebView; gunakan browser sistem + deep link.
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true },
    })
    if (error) throw error
    await Browser.open({ url: data.url })
  } else {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + window.location.pathname },
    })
    if (error) throw error
  }
}

export function listenDeepLink() {
  if (!Capacitor.isNativePlatform()) return
  CapApp.addListener('appUrlOpen', async ({ url }) => {
    if (!url.startsWith('app.tamengjudol://')) return
    try { await Browser.close() } catch (_) {}
    const frag = url.split('#')[1] || url.split('?')[1] || ''
    const q = new URLSearchParams(frag)
    const access_token = q.get('access_token')
    const refresh_token = q.get('refresh_token')
    if (access_token && refresh_token) await supabase.auth.setSession({ access_token, refresh_token })
    else if (q.get('code')) await supabase.auth.exchangeCodeForSession(q.get('code'))
  })
}

export const signOut = () => supabase.auth.signOut()
