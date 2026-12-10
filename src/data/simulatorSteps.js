// Daftar pertanyaan (key di objek `answers`) yang wajib diisi pada tiap langkah.
export const STEP_FIELDS = {
  1: ["temp", "hum", "rain", "water"],
  2: ["soilType", "lime", "weed"],
  3: ["leafColor", "urea", "fosfor", "pSymptom", "kalium", "kSymptom", "organic"],
};

// Semua jawaban kosong di awal, jadi pengguna harus memilih sendiri.
export const EMPTY_ANSWERS = Object.fromEntries(
  Object.values(STEP_FIELDS)
    .flat()
    .map((key) => [key, ""])
);

export function isStepComplete(answers, step) {
  return STEP_FIELDS[step].every((key) => Boolean(answers[key]));
}

// Mengembalikan nomor langkah pertama yang belum lengkap (1-3), atau null jika semua sudah terisi.
export function firstIncompleteStep(answers) {
  for (const step of [1, 2, 3]) {
    if (!isStepComplete(answers, step)) return step;
  }
  return null;
}

// Langkah `target` boleh dibuka kalau semua langkah sebelumnya sudah lengkap.
export function canOpenStep(answers, target) {
  for (let s = 1; s < target; s++) {
    if (!isStepComplete(answers, s)) return false;
  }
  return true;
}
