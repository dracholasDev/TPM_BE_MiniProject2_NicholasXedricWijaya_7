// Error buatan kita sendiri: membawa status code HTTP dan (opsional) detail error per field.
// Contoh: throw new AppError("Tanaman tidak ditemukan.", 404)
export default class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
