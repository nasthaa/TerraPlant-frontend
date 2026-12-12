import * as api from "../localApi.js";

// Versi tanpa backend: semua perhitungan berjalan di browser (lihat localApi.js).
export class AgroPredictClient {
  fetchHealth() {
    return api.fetchHealth();
  }

  fetchSamples() {
    return api.fetchSamples();
  }

  predictCrop(features) {
    return api.predictCrop(features);
  }

  fetchModelMetrics() {
    return api.fetchModelMetrics();
  }

  fetchDataset(params) {
    return api.fetchDataset(params);
  }
}

export const apiClient = new AgroPredictClient();