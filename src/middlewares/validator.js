// validator.js : memeriksa isi request SEBELUM sampai ke controller.
// Validasi di frontend bisa dilewati (misalnya lewat Postman), jadi server wajib memeriksa lagi.

import AppError from "../utils/AppError.js";

const LOCATIONS = ["Dalam ruangan", "Balkon", "Halaman"];
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

const isValidDate = (value) =>
  typeof value === "string" && DATE_FORMAT.test(value) && !Number.isNaN(new Date(value).getTime());

// Batas tanggal = besok (UTC), supaya pengguna di zona waktu depan UTC (WIB) tidak salah ditolak.
const getMaxDate = () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// Pembantu: jalankan aturan hanya jika field ada (mode partial untuk PATCH) atau wajib (POST/PUT)
const createChecker = (body, errors, partial) => (field, rule) => {
  if (partial && body[field] === undefined) return;
  const message = rule(body[field]);
  if (message) errors[field] = message;
};

const finish = (errors, next) =>
  Object.keys(errors).length > 0 ? next(new AppError("Data tidak valid.", 400, errors)) : next();

export const validateId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return next(new AppError("ID harus berupa bilangan bulat positif.", 400));
  }
  next();
};

export const validatePlant = ({ partial = false } = {}) => (req, res, next) => {
  const body = req.body ?? {};
  const errors = {};
  const check = createChecker(body, errors, partial);

  if (partial && Object.keys(body).length === 0) errors.body = "Kirim minimal satu field untuk diubah.";

  check("name", (v) =>
    typeof v === "string" && v.trim().length >= 2 && v.trim().length <= 40 ? null : "Nama harus teks 2-40 karakter.");
  check("categoryId", (v) =>
    Number.isInteger(v) && v > 0 ? null : "categoryId harus bilangan bulat positif.");
  check("location", (v) =>
    LOCATIONS.includes(v) ? null : `Lokasi harus salah satu dari: ${LOCATIONS.join(", ")}.`);
  check("wateringInterval", (v) =>
    Number.isInteger(v) && v >= 1 && v <= 60 ? null : "wateringInterval harus bilangan bulat 1-60.");
  check("lastWatered", (v) => {
    if (!isValidDate(v)) return "lastWatered harus berformat YYYY-MM-DD.";
    return v > getMaxDate() ? "Tanggal tidak boleh di masa depan." : null;
  });

  if (body.notes !== undefined && body.notes !== null) {
    if (typeof body.notes !== "string" || body.notes.length > 120) {
      errors.notes = "Catatan harus teks maksimal 120 karakter.";
    }
  }
  finish(errors, next);
};

export const validateCategory = ({ partial = false } = {}) => (req, res, next) => {
  const body = req.body ?? {};
  const errors = {};
  const check = createChecker(body, errors, partial);

  if (partial && Object.keys(body).length === 0) errors.body = "Kirim minimal satu field untuk diubah.";

  check("name", (v) =>
    typeof v === "string" && v.trim().length >= 2 && v.trim().length <= 30 ? null : "Nama harus teks 2-30 karakter.");

  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== "string" || body.description.length > 100) {
      errors.description = "Deskripsi harus teks maksimal 100 karakter.";
    }
  }
  finish(errors, next);
};
