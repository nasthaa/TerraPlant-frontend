import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Database,
  FlaskConical,
  LayoutDashboard,
  Leaf,
  Search,
  Sparkles,
} from "lucide-react";
import { apiClient } from "./services/AgroPredictClient";
import { FeatureEstimator } from "./services/FeatureEstimator";
import {
  CLIMATE_QUESTIONS,
  NPK_QUESTIONS,
  PH_QUESTIONS,
} from "./data/questionnaireConfig";
import DashboardPage from "./pages/DashboardPage";
import SimulatorPage from "./pages/SimulatorPage";
import ImportancePage from "./pages/ImportancePage";
import DatasetPage from "./pages/DatasetPage";
import MetricsPage from "./pages/MetricsPage";
import { EMPTY_ANSWERS, firstIncompleteStep } from "./data/simulatorSteps";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "simulator", label: "Simulator", icon: FlaskConical },
  { id: "importance", label: "Feature Importance", icon: Sparkles },
  { id: "eda", label: "Dataset dan EDA", icon: Database },
  { id: "metrics", label: "Validasi dan Metrik", icon: BarChart3 },
];

const estimator = new FeatureEstimator(CLIMATE_QUESTIONS, PH_QUESTIONS, NPK_QUESTIONS);

export default function App() {
  const getInitialTab = () => {
    const hash = window.location.hash.replace("#", "");
    const validTabs = [...TABS.map((t) => t.id), "docs"];
    return validTabs.includes(hash) ? hash : "dashboard";
  };

  const [activeTab, setActiveTab] = useState(getInitialTab);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    window.location.hash = tabId;
  };
  const [simStep, setSimStep] = useState(1);
  const [backendOnline, setBackendOnline] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [answers, setAnswers] = useState(EMPTY_ANSWERS);

  const handleSetAnswers = (updater) => {
    setError("");
    setAnswers(updater);
  };

  useEffect(() => {
    apiClient.fetchHealth().then(() => setBackendOnline(true)).catch(() => setBackendOnline(false));
    apiClient.fetchModelMetrics().then((data) => setMetrics(data)).catch(() => {});
  }, []);

  const estimatedFeatures = estimator.estimate(answers);

  const handleRunPrediction = async () => {
    setError("");
    const incompleteStep = firstIncompleteStep(answers);
    if (incompleteStep) {
      setSimStep(incompleteStep);
      handleTabChange("simulator");
      setError("Lengkapi semua pertanyaan di simulator terlebih dahulu.");
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.predictCrop(estimatedFeatures);
      setPrediction(res);
      setSimStep(4);
      handleTabChange("simulator");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = async () => {
    setError("");
    try {
      const data = await apiClient.fetchSamples();
      if (data.samples?.[0]) {
        await handleRunPrediction();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReset = () => {
    setAnswers(EMPTY_ANSWERS);
    setPrediction(null);
    setSimStep(1);
    setError("");
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand-info">
          <div className="brand-icon"><Leaf size={20} /></div>
          <div>
            <div className="brand-title">TerraPlant</div>
            <div className="brand-subtitle">Smart Insights for Every Acre.</div>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleRunPrediction} disabled={loading}>
            <FlaskConical size={14} />
            {loading ? "Memproses..." : "Jalankan Prediksi"}
          </button>
          <div className="search-box">
            <Search size={14} color="#64748b" />
            <input
              type="text"
              placeholder="Cari varietas/parameter"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="main-layout">
        <aside className="side-nav">
          <nav className="nav-tabs">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`nav-item ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => handleTabChange(tab.id)}
                >
                  <Icon size={17} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="nav-footer">
            <button
              className={`nav-item ${activeTab === "docs" ? "active" : ""}`}
              onClick={() => handleTabChange("docs")}
            >
              <BookOpen size={17} />
              <span>Dokumentasi Model</span>
            </button>
            <div className="status-pill">
              <span className={`status-dot ${backendOnline ? "online" : ""}`} />
              <span>TerraPlant v1.0 • {backendOnline ? "API Online" : "API Offline"}</span>
            </div>
          </div>
        </aside>

        <main className="content-canvas">
          {error && (
            <div className="banner banner-error">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          {activeTab === "dashboard" && <DashboardPage metrics={metrics} backendOnline={backendOnline} />}
          {activeTab === "simulator" && (
            <SimulatorPage
              simStep={simStep}
              setSimStep={setSimStep}
              answers={answers}
              setAnswers={handleSetAnswers}
              estimatedFeatures={estimatedFeatures}
              prediction={prediction}
              loading={loading}
              onRunPrediction={handleRunPrediction}
              onReset={handleReset}
            />
          )}
          {activeTab === "importance" && (
            <ImportancePage
              estimatedFeatures={estimatedFeatures}
              metrics={metrics}
              prediction={prediction}
            />
          )}
          {activeTab === "eda" && <DatasetPage metrics={metrics} />}
          {activeTab === "metrics" && <MetricsPage metrics={metrics} />}
          {activeTab === "docs" && (
            <div className="card">
              <h3>Dokumentasi Model</h3>
              <p style={{ fontSize: 13, color: "#475569", marginTop: 6 }}>
                Data evaluasi dimuat dari berkas <code>metrics.json</code> backend tanpa penyimpanan database.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}