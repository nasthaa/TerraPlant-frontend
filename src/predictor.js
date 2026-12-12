// Prediksi TerraPlant di browser: meniru ModelService.predict() dari backend.
// Pemakaian:
//   import { loadModel, predict } from './predictor.js'
//   const model = await loadModel(`${import.meta.env.BASE_URL}model.json`)
//   const hasil = predict(model, { N, P, K, ph, temperature, humidity, rainfall })

export async function loadModel(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Gagal memuat model (${res.status})`)
  return res.json()
}

function applyTransforms(x, transforms) {
  let v = x.slice()
  for (const t of transforms) {
    if (t.type === 'center_scale') {
      v = v.map((val, i) => (val - t.center[i]) / t.scale[i])
    } else if (t.type === 'affine') {
      v = v.map((val, i) => val * t.mul[i] + t.add[i])
    } else {
      throw new Error(`Transformer tidak dikenal: ${t.type}`)
    }
  }
  return v
}

function knnProba(m, raw) {
  const x = applyTransforms(raw, m.transforms)
  const n = m.X.length
  const dist = new Array(n)
  for (let i = 0; i < n; i++) {
    const row = m.X[i]
    let s = 0
    for (let j = 0; j < x.length; j++) {
      const d = Math.abs(row[j] - x[j])
      s += m.p === 2 ? d * d : m.p === 1 ? d : Math.pow(d, m.p)
    }
    dist[i] = m.p === 2 ? Math.sqrt(s) : m.p === 1 ? s : Math.pow(s, 1 / m.p)
  }
  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((a, b) => dist[a] - dist[b] || a - b)
  const nb = order.slice(0, m.k)

  let w = nb.map(() => 1)
  if (m.weights === 'distance') {
    if (nb.some((i) => dist[i] === 0)) {
      w = nb.map((i) => (dist[i] === 0 ? 1 : 0))
    } else {
      w = nb.map((i) => 1 / dist[i])
    }
  }
  const probs = new Array(m.classes.length).fill(0)
  let total = 0
  nb.forEach((idx, j) => {
    probs[m.y[idx]] += w[j]
    total += w[j]
  })
  return probs.map((p) => p / total)
}

function cartProba(m, raw) {
  const x = applyTransforms(raw, m.transforms)
  let node = 0
  while (m.left[node] !== -1) {
    // scikit-learn membandingkan nilai sebagai float32
    node = Math.fround(x[m.feature[node]]) <= m.threshold[node] ? m.left[node] : m.right[node]
  }
  return m.proba[node]
}

function kmeansPredict(m, raw) {
  const x = applyTransforms(raw, m.transforms)
  let best = 0
  let bestD = Infinity
  m.centers.forEach((c, k) => {
    let s = 0
    for (let j = 0; j < x.length; j++) s += (x[j] - c[j]) ** 2
    if (s < bestD) {
      bestD = s
      best = k
    }
  })
  return best
}

function round4(v) {
  return Number(v.toFixed(4))
}

function buildPrediction(name, classes, probs) {
  const pairs = classes
    .map((c, i) => [c, probs[i]])
    .filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
  const candidates = pairs.map(([crop, s]) => ({ crop, score: round4(s) }))
  return {
    model_name: name,
    top_crop: candidates.length ? candidates[0].crop : null,
    candidates,
    is_tie: candidates.length >= 2 && candidates[0].score === candidates[1].score,
  }
}

export function validateInput(input) {
  const limits = { N: [0, Infinity], P: [0, Infinity], K: [0, Infinity], ph: [0, 14],
    temperature: [-Infinity, Infinity], humidity: [0, 100], rainfall: [0, Infinity] }
  for (const [key, [lo, hi]] of Object.entries(limits)) {
    const v = Number(input[key])
    if (!Number.isFinite(v)) throw new Error(`${key} harus berupa angka`)
    if (v < lo || v > hi) throw new Error(`${key} harus di antara ${lo} dan ${hi}`)
  }
}

export function predict(model, input) {
  validateInput(input)
  const raw = model.feature_order.map((f) => Number(input[f]))
  const oos = Object.entries(model.feature_ranges)
    .filter(([f, b]) => input[f] < b.min || input[f] > b.max)
    .map(([f]) => f)

  return {
    model_version: model.model_version,
    out_of_scope: oos.length > 0,
    out_of_scope_features: oos,
    knn: buildPrediction('K-NN', model.knn.classes, knnProba(model.knn, raw)),
    cart: buildPrediction('CART', model.cart.classes, cartProba(model.cart, raw)),
    cluster_id: kmeansPredict(model.kmeans, raw),
  }
}