import { supabase } from './supabase.js'
// Memanggil Edge Function `ai-assist` (kunci API AI tersimpan di server, bukan di aplikasi).
export async function askAI(mode, payload) {
  const { data, error } = await supabase.functions.invoke('ai-assist', { body: { mode, ...payload } })
  if (error) throw error
  return data
}
