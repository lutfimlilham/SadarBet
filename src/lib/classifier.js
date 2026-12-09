// Inferensi Naive Bayes di perangkat. Logika HARUS identik dengan ml/text_utils.py.
import { T_FLAG, T_UNSURE } from '../config.js'

const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's' }
let model = null

export async function loadModel() {
  if (!model) model = await (await fetch(`${import.meta.env.BASE_URL}model.json`)).json()
  return model
}
export function setModel(m) { model = m }

export function normalize(text) {
  let t = text.toLowerCase().replace(/[013457@$]/g, (c) => LEET[c])
  t = t.replace(/[^a-z0-9]+/g, ' ').trim()
  const tokens = t ? t.split(' ') : []
  const out = []
  let run = []
  const flush = () => { if (run.length >= 3) out.push(run.join('')); else out.push(...run); run = [] }
  for (const tok of tokens) {
    if (tok.length === 1 && /[a-z]/.test(tok)) { run.push(tok); continue }
    flush(); out.push(tok)
  }
  flush()
  return out.join(' ')
}

function wordNgrams(word, nMin, nMax) {
  const w = ` ${word} `
  const grams = []
  for (let n = nMin; n <= nMax; n++) {
    if (w.length < n) continue
    for (let i = 0; i + n <= w.length; i++) grams.push(w.slice(i, i + n))
  }
  return grams
}

export function classify(text, m) {
  const words = normalize(text).split(' ').filter(Boolean)
  let score = m.prior
  const contrib = []
  for (const word of words) {
    let s = 0
    for (const g of wordNgrams(word, m.n_min, m.n_max)) s += m.weights[g] ?? 0
    score += s
    contrib.push({ word, s })
  }
  const p = 1 / (1 + Math.exp(-Math.max(-50, Math.min(50, score))))
  const top = contrib.filter((c) => c.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map((c) => c.word)
  return { p, top }
}

export const decide = (p) => (p >= T_FLAG ? 'judol' : p < T_UNSURE ? 'aman' : 'tidak_pasti')
