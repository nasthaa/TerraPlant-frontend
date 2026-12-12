const DEFAULT_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

export class AgroPredictClient {
  constructor(baseUrl = DEFAULT_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async _request(path, options = {}) {
    const res = await fetch(`${this.baseUrl}${path}`, options);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Request gagal (${res.status})`);
    }
    return res.json();
  }

  fetchHealth() {
    return this._request("/health");
  }

  fetchSamples() {
    return this._request("/predict/samples");
  }

  predictCrop(features) {
    return this._request("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(features),
    });
  }

  fetchModelMetrics() {
    return this._request("/models/metrics");
  }

  fetchDataset({ page = 1, limit = 6, crop = "" } = {}) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (crop) params.set("crop", crop);
    return this._request(`/dataset?${params.toString()}`);
  }
}

export const apiClient = new AgroPredictClient();
