import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Cloud,
  Cpu,
  Leaf,
  Mountain,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
} from "lucide-react";
import {
  CLIMATE_QUESTIONS,
  NPK_QUESTIONS,
  PH_QUESTIONS,
} from "../data/questionnaireConfig";
import { canOpenStep, isStepComplete } from "../data/simulatorSteps";

export default function SimulatorPage({
  simStep,
  setSimStep,
  answers,
  setAnswers,
  estimatedFeatures,
  prediction,
  loading,
  onRunPrediction,
  onReset,
}) {
  return (
    <>
      <div className="sim-header">
        <div>
          <h2 style={{ fontSize: 19, fontWeight: 600 }}>
            Simulator Prediksi Rekomendasi Tanaman Real-Time
          </h2>
          <p style={{ fontSize: 12, color: "#475569" }}>
            Ubah nilai 7 parameter agroklimat di bawah untuk menjalankan inferensi model klasifikasi.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="btn btn-outline" onClick={onReset}>
            <RotateCcw size={13} />
            Reset Default
          </button>
          <span className="badge">Live Engine v1.0</span>
        </div>
      </div>

      <div className="sim-stepper">
        {[
          { step: 1, label: "LANGKAH 1", title: "Kondisi Iklim" },
          { step: 2, label: "LANGKAH 2", title: "Keasaman Tanah (pH)" },
          { step: 3, label: "LANGKAH 3", title: "Kesuburan Tanah (N, P, K)" },
          { step: 4, label: "EVALUASI", title: "Hasil Analisis" },
        ].map((s) => {
          const unlocked = canOpenStep(answers, s.step);
          const done = s.step < 4 && isStepComplete(answers, s.step);
          return (
          <button
            key={s.step}
            type="button"
            className={`sim-step ${simStep === s.step ? "active" : ""} ${done ? "done" : ""}`}
            onClick={() => setSimStep(s.step)}
            disabled={!unlocked}
            title={unlocked ? undefined : "Lengkapi langkah sebelumnya dulu"}
          >
            <div className="sim-step-circle">
              {s.step === 4 ? <CheckCircle2 size={16} /> : s.step}
            </div>
            <div>
              <div className="sim-step-label">{s.label}</div>
              <div className="sim-step-title">{s.title}</div>
            </div>
          </button>
          );
        })}
      </div>

      {simStep === 1 && (
        <>
          <div className="sim-section-bar">
            <span>Bagian A: Identifikasi Mikroklimat dan Hidrologi Lahan</span>
            <span style={{ color: "#00652C", fontSize: 12 }}>Langkah 1 dari 3</span>
          </div>
          <div className="question-grid">
            {CLIMATE_QUESTIONS.map((q) => (
              <div key={q.id} className="question-card">
                <div className="question-title">
                  <span className="q-num">{q.num}</span>
                  <span>{q.question}</span>
                </div>
                <div className="options-row">
                  {q.options.map((opt) => {
                    const OptIcon = opt.icon;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        className={`option-tile ${answers[q.id] === opt.label ? "selected" : ""}`}
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt.label }))}
                      >
                        {OptIcon && <OptIcon size={16} />}
                        <span className="option-title">{opt.label}</span>
                        <span className="option-sub">{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
            {!isStepComplete(answers, 1) && (
              <span className="step-hint">Pilih satu jawaban di setiap pertanyaan untuk melanjutkan.</span>
            )}
            <button
              className="btn btn-primary"
              onClick={() => setSimStep(2)}
              disabled={!isStepComplete(answers, 1)}
            >
              Lanjut ke Bagian B: Keasaman Tanah
              <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}

      {simStep === 2 && (
        <>
          <div className="sim-section-bar">
            <span>Bagian B: Evaluasi Keasaman Tanah (pH) dan Kapur Pertanian</span>
            <span style={{ color: "#00652C", fontSize: 12 }}>Langkah 2 dari 3</span>
          </div>
          <div className="question-card">
            <div className="question-title">
              <span className="q-num">5</span>
              <span>Lahanmu termasuk kategori jenis apa?</span>
            </div>
            <div className="options-row">
              {PH_QUESTIONS.soilType.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`option-tile ${answers.soilType === opt.label ? "selected" : ""}`}
                  onClick={() => setAnswers((p) => ({ ...p, soilType: opt.label }))}
                >
                  <span className="option-title">{opt.label}</span>
                  <span className="option-sub">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="question-grid">
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">6</span>
                <span>Pernah memberi kapur pertanian dalam 2 tahun terakhir?</span>
              </div>
              <div className="options-row">
                {PH_QUESTIONS.lime.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.lime === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, lime: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                    <span className="option-sub">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">7</span>
                <span>Gulma liar mana yang paling dominan tumbuh di sekitar petakan lahanmu?</span>
              </div>
              <div className="options-row">
                {PH_QUESTIONS.weed.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.weed === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, weed: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                    <span className="option-sub">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <button className="btn btn-outline" onClick={() => setSimStep(1)}>
              <ArrowLeft size={15} />
              Kembali ke Bagian A: Kondisi Iklim
            </button>
            {!isStepComplete(answers, 2) && (
              <span className="step-hint">Pilih satu jawaban di setiap pertanyaan untuk melanjutkan.</span>
            )}
            <button
              className="btn btn-primary"
              onClick={() => setSimStep(3)}
              disabled={!isStepComplete(answers, 2)}
            >
              Lanjut ke Bagian C: Kesuburan Tanah
              <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}

      {simStep === 3 && (
        <>
          <div className="sim-section-bar">
            <span>Bagian C: Pengukuran Status Kesuburan Makro (N, P, K)</span>
            <span style={{ color: "#00652C", fontSize: 12 }}>Langkah 3 dari 3</span>
          </div>
          <div className="question-card">
            <div className="question-title">
              <span className="q-num">8</span>
              <span>Pilih warna daun tanaman di lahanmu saat ini:</span>
            </div>
            <div className="options-row">
              {NPK_QUESTIONS.leafColor.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`option-tile ${answers.leafColor === opt.label ? "selected" : ""}`}
                  onClick={() => setAnswers((p) => ({ ...p, leafColor: opt.label }))}
                >
                  <span className="option-title">{opt.label}</span>
                  <span className="option-sub">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="question-grid">
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">9</span>
                <span>Seberapa sering dan banyak kamu memberikan pupuk Urea/ZA?</span>
              </div>
              <div className="options-row">
                {NPK_QUESTIONS.freq5.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.urea === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, urea: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">10</span>
                <span>Seberapa sering kamu memberikan pupuk Fosfor (SP-36/TSP/NPK)?</span>
              </div>
              <div className="options-row">
                {NPK_QUESTIONS.freq5.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.fosfor === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, fosfor: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">11</span>
                <span>Pernah melihat tanaman tampak kerdil atau daun tua berwarna keunguan?</span>
              </div>
              <div className="options-row">
                {NPK_QUESTIONS.pSymptom.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.pSymptom === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, pSymptom: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                    <span className="option-sub">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">12</span>
                <span>Seberapa sering kamu memberikan pupuk Kalium (KCl/ZK/NPK)?</span>
              </div>
              <div className="options-row">
                {NPK_QUESTIONS.freq5.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.kalium === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, kalium: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">13</span>
                <span>Pernah melihat tepi daun tua mengering atau batang mudah rebah?</span>
              </div>
              <div className="options-row">
                {NPK_QUESTIONS.kSymptom.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.kSymptom === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, kSymptom: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                    <span className="option-sub">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="question-card">
              <div className="question-title">
                <span className="q-num">14</span>
                <span>Apakah kamu menambahkan kompos atau mengembalikan jerami ke tanah?</span>
              </div>
              <div className="options-row">
                {NPK_QUESTIONS.organic.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-tile ${answers.organic === opt.label ? "selected" : ""}`}
                    onClick={() => setAnswers((p) => ({ ...p, organic: opt.label }))}
                  >
                    <span className="option-title">{opt.label}</span>
                    <span className="option-sub">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <button className="btn btn-outline" onClick={() => setSimStep(2)}>
              <ArrowLeft size={15} />
              Kembali ke Bagian B
            </button>
            {!isStepComplete(answers, 3) && (
              <span className="step-hint">Pilih satu jawaban di setiap pertanyaan untuk melanjutkan.</span>
            )}
            <button
              className="btn btn-primary"
              onClick={onRunPrediction}
              disabled={loading || !isStepComplete(answers, 3)}
            >
              <Sparkles size={15} />
              {loading ? "Memproses..." : "Hitung & Jalankan Inferensi"}
            </button>
          </div>
        </>
      )}

      {simStep === 4 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            className="card"
            style={{
              background: "linear-gradient(135deg, #00652c 0%, #15803d 100%)",
              color: "#ffffff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.9 }}>
                INFERENCE ENGINE SELESAI DIJALANKAN
              </div>
              <h3 style={{ fontSize: 20, marginTop: 4 }}>
                Evaluasi Komprehensif Rekomendasi Tanaman
              </h3>
              <p style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                Transformasi observasi lapangan kualitatif berhasil dikuantifikasi ke dalam ruang vektor agroklimat Machine Learning.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-outline" onClick={onReset}>
                <RotateCcw size={14} />
                Ulangi Kuesioner
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 1fr) minmax(360px, 1.8fr)", gap: 16, alignItems: "start" }}>
            {/* Left Column: Ringkasan Observasi Petani */}
            <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ClipboardList size={18} color="#15803d" />
                  <div>
                    <h4 style={{ fontSize: 15 }}>Ringkasan Observasi Petani</h4>
                    <span style={{ fontSize: 11, color: "#64748b" }}>Rekapitulasi Parameter Lapangan</span>
                  </div>
                </div>
                <span className="badge">Status Lengkap (14/14)</span>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#00652c", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                  <Cloud size={14} />
                  Bagian A: Iklim dan Ketersediaan Air
                </div>
                <div style={{ background: "#f8fafc", borderRadius: 8, padding: "8px 12px" }}>
                  <div className="candidate-row"><span>Sensasi Suhu</span><strong>{answers.temp}</strong></div>
                  <div className="candidate-row"><span>Tingkat Kelembapan</span><strong>{answers.hum}</strong></div>
                  <div className="candidate-row"><span>Curah Hujan</span><strong>{answers.rain}</strong></div>
                  <div className="candidate-row"><span>Sumber Air</span><strong>{answers.water}</strong></div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#00652c", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                  <Mountain size={14} />
                  Bagian B: Kondisi Lahan &amp; Estimasi pH
                </div>
                <div style={{ background: "#f8fafc", borderRadius: 8, padding: "8px 12px" }}>
                  <div className="candidate-row"><span>Tipe Lahan</span><strong>{answers.soilType}</strong></div>
                  <div className="candidate-row"><span>Aplikasi Kapur</span><strong>{answers.lime}</strong></div>
                  <div className="candidate-row"><span>Gulma Dominan</span><strong>{answers.weed}</strong></div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#00652c", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                  <Leaf size={14} />
                  Bagian C: Manajemen Hara &amp; Pemupukan NPK
                </div>
                <div style={{ background: "#f8fafc", borderRadius: 8, padding: "8px 12px" }}>
                  <div className="candidate-row"><span>Warna Daun</span><strong>{answers.leafColor}</strong></div>
                  <div className="candidate-row"><span>Pupuk Urea / Fosfor / Kalium</span><strong>{answers.urea}</strong></div>
                  <div className="candidate-row"><span>Bahan Organik</span><strong>{answers.organic}</strong></div>
                </div>
              </div>

              <div style={{ background: "#f5f3ff", borderRadius: 10, padding: 12, display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "#15803d", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <ShieldCheck size={18} color="#ffffff" />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>Status Kelayakan Agronomi: TINGGI</div>
                  <p style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>
                    Parameter observasi lengkap dan siap diproses oleh pipeline K-NN, CART, dan K-Means.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Klasifikasi Model + Vektor Fitur */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {!prediction ? (
                <div className="card">
                  <p style={{ fontSize: 13, color: "#475569" }}>
                    Belum ada hasil inferensi. Klik <strong>Jalankan Prediksi</strong> di header atau tombol <strong>Hitung &amp; Jalankan Inferensi</strong> di Langkah 3.
                  </p>
                </div>
              ) : (
                <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Cpu size={18} color="#15803d" />
                      <div>
                        <h4 style={{ fontSize: 15 }}>Klasifikasi Model (K-NN Utama &amp; CART Pembanding)</h4>
                        <span style={{ fontSize: 11, color: "#64748b" }}>Multi-class Probabilistic Confidence Score</span>
                      </div>
                    </div>
                    <span className="badge">Cluster K-Means #{prediction.cluster_id}</span>
                  </div>

                  <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Sprout size={22} color="#15803d" />
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#15803d" }}>REKOMENDASI UTAMA TERATAS (K-NN)</div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: "#0f172a", textTransform: "capitalize" }}>
                          {prediction.knn?.top_crop || "-"}
                        </div>
                        <div style={{ fontSize: 12, color: "#475569" }}>
                          Pembanding CART: <strong style={{ textTransform: "capitalize" }}>{prediction.cart?.top_crop || "-"}</strong>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 11, color: "#64748b" }}>Tingkat Keyakinan</div>
                      <div style={{ fontSize: 24, fontWeight: 700, color: "#00652c" }}>
                        {prediction.knn?.candidates?.[0]
                          ? `${(prediction.knn.candidates[0].score * 100).toFixed(1)}%`
                          : "—"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Alternatif Rekomendasi (Top Candidates):</div>
                    <div className="results-grid">
                      {[prediction.knn, prediction.cart].map((modelRes) => (
                        <div key={modelRes.model_name} style={{ background: "#f8fafc", borderRadius: 8, padding: 10 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Model {modelRes.model_name}</div>
                          {modelRes.candidates.map((c, idx) => (
                            <div key={c.crop} className="candidate-row">
                              <span style={{ textTransform: "capitalize" }}>#{idx + 1} {c.crop}</span>
                              <strong>{(c.score * 100).toFixed(1)}%</strong>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <SlidersHorizontal size={18} color="#15803d" />
                    <div>
                      <h4 style={{ fontSize: 15 }}>Vektor Fitur Terestimasi (Input Matrix)</h4>
                      <span style={{ fontSize: 11, color: "#64748b" }}>
                        Secara instan diproyeksikan dari 14 observasi lapangan.
                      </span>
                    </div>
                  </div>
                </div>
                <div className="kpi-grid">
                  <div className="card kpi-card"><span className="kpi-title">Nitrogen (N)</span><span className="kpi-value">{estimatedFeatures.N} mg/kg</span><span className="badge">Optimal</span></div>
                  <div className="card kpi-card"><span className="kpi-title">Fosfor (P)</span><span className="kpi-value">{estimatedFeatures.P} mg/kg</span><span className="badge">Cukup</span></div>
                  <div className="card kpi-card"><span className="kpi-title">Kalium (K)</span><span className="kpi-value">{estimatedFeatures.K} mg/kg</span><span className="badge">Optimal</span></div>
                  <div className="card kpi-card"><span className="kpi-title">pH Tanah</span><span className="kpi-value">{estimatedFeatures.ph}</span><span className="badge">Ideal</span></div>
                  <div className="card kpi-card"><span className="kpi-title">Temperatur</span><span className="kpi-value">{estimatedFeatures.temperature}°C</span><span className="badge">Tropis</span></div>
                  <div className="card kpi-card"><span className="kpi-title">Kelembapan</span><span className="kpi-value">{estimatedFeatures.humidity}%</span><span className="badge">Tinggi</span></div>
                  <div className="card kpi-card"><span className="kpi-title">Curah Hujan</span><span className="kpi-value">{estimatedFeatures.rainfall} mm</span><span className="badge">Kondusif</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}