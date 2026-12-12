// Bandingkan hasil JavaScript dengan hasil scikit-learn.
// Jalankan: node check.mjs <model.json> <test_cases.json>
import { readFileSync } from 'node:fs'
import { predict } from './predictor.js'

const [modelPath = 'model.json', casesPath = 'test_cases.json'] = process.argv.slice(2)
const model = JSON.parse(readFileSync(modelPath, 'utf8'))
const cases = JSON.parse(readFileSync(casesPath, 'utf8'))

let bad = 0
for (const [i, c] of cases.entries()) {
  const got = predict(model, c.input)
  if (JSON.stringify(got) !== JSON.stringify(c.expected)) {
    bad++
    if (bad <= 3) {
      console.log(`Beda di kasus ${i}:`, c.input)
      console.log(' JS      :', JSON.stringify(got))
      console.log(' sklearn :', JSON.stringify(c.expected))
    }
  }
}
console.log(bad === 0 ? `SEMUA SAMA (${cases.length} kasus)` : `${bad} dari ${cases.length} kasus berbeda`)
process.exit(bad === 0 ? 0 : 1)