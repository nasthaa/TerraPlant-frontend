// Pengganti backend TerraPlant yang berjalan sepenuhnya di browser.
// Meniru endpoint: /health, /predict, /predict/samples, /models/metrics, /dataset
import { loadModel, predict } from './predictor.js'

const BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './'

const SAMPLE_INPUTS = [
  {
    label: 'Contoh Lahan Padi',
    is_sample: true,
    features: { N: 90, P: 42, K: 43, ph: 6.5, temperature: 20.88, humidity: 82.0, rainfall: 202.94 },
  },
  {
    label: 'Contoh Lahan Jagung',
    is_sample: true,
    features: { N: 78, P: 48, K: 22, ph: 6.1, temperature: 23.5, humidity: 65.0, rainfall: 85.0 },
  },
]

let modelPromise = null
let csvPromise = null

function getModel() {
  if (!modelPromise) modelPromise = loadModel(`${BASE}model.json`)
  return modelPromise
}

async function getRows() {
  if (!csvPromise) {
    csvPromise = fetch(`${BASE}Crop_recommendation.csv`).then(async (res) => {
      if (!res.ok) throw new Error('Berkas dataset Crop_recommendation.csv tidak ditemukan.')
      const lines = (await res.text()).split(/\r?\n/).filter((l) => l.trim() !== '')
      const header = lines[0].split(',').map((h) => h.trim())
      return lines.slice(1).map((line) => {
        const cells = line.split(',')
        const row = {}
        header.forEach((h, i) => (row[h] = cells[i].trim()))
        return row
      })
    })
  }
  return csvPromise
}

const round2 = (v) => Number(Number(v).toFixed(2))

export async function fetchHealth() {
  return { status: 'ok' }
}

export async function fetchSamples() {
  return { notice: 'Data contoh, bukan hasil pemeriksaan lahan Anda.', samples: SAMPLE_INPUTS }
}

export async function predictCrop(features) {
  const model = await getModel()
  return predict(model, features)
}

export async function fetchModelMetrics() {
  const res = await fetch(`${BASE}metrics.json`)
  if (!res.ok) throw new Error('Gagal memuat metrik model')
  return res.json()
}

export async function fetchDataset({ page = 1, limit = 10, crop = '' } = {}) {
  const all = await getRows()
  const crops = [...new Set(all.map((r) => r.label))].sort()

  let indexed = all.map((r, idx) => ({ r, idx }))
  if (crop) indexed = indexed.filter(({ r }) => r.label.toLowerCase() === String(crop).toLowerCase())

  const total = indexed.length
  let totalPages, start, end
  if (limit === 0) {
    totalPages = 1
    start = 0
    end = total
  } else {
    totalPages = Math.max(1, Math.ceil(total / limit))
    start = (page - 1) * limit
    end = start + limit
  }

  const rows = indexed.slice(start, end).map(({ r, idx }) => ({
    id: `#AGR-${String(idx + 1).padStart(3, '0')}`,
    N: Number(r.N),
    P: Number(r.P),
    K: Number(r.K),
    temperature: round2(r.temperature),
    humidity: round2(r.humidity),
    ph: round2(r.ph),
    rainfall: round2(r.rainfall),
    label: r.label,
  }))

  return { page, limit, total, total_pages: totalPages, crops, rows }
}