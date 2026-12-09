// Memastikan klasifikasi JS = Python. Jalankan: npm run test:parity (setelah python ml/train.py)
import fs from 'node:fs'
import { classify, setModel } from '../src/lib/classifier.js'
setModel(JSON.parse(fs.readFileSync(new URL('../public/model.json', import.meta.url))))
const samples = JSON.parse(fs.readFileSync(new URL('./parity_samples.json', import.meta.url)))
let worst = 0
for (const s of samples) worst = Math.max(worst, Math.abs(classify(s.text, JSON.parse(fs.readFileSync(new URL('../public/model.json', import.meta.url)))).p - s.p))
console.log(`${samples.length} sampel, selisih probabilitas maksimum JS vs Python: ${worst.toExponential(2)}`)
process.exit(worst < 1e-3 ? 0 : 1)
