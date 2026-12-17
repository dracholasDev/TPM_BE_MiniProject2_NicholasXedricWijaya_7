// errorHandler.js : SATU tempat untuk mengubah semua jenis error menjadi response JSON yang rapi.
// Controller cukup memanggil next(error) atau melempar AppError.

import { Prisma } from "@prisma/client";
import AppError from "../utils/AppError.js";
import { sendError } from "../utils/response.js";

// Dipasang SETELAH semua route: menangkap request ke URL yang tidak ada.
export const notFoundHandler = (req, res, next) =>
  next(new AppError(`Rute ${req.method} ${req.originalUrl} tidak ditemukan.`, 404));

// Express mengenali error middleware dari jumlah parameternya: harus 4 (err, req, res, next).
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002": // melanggar @unique
        statusCode = 409;
        message = "Data dengan nama yang sama sudah ada.";
        break;
      case "P2025": // update/delete pada data yang tidak ada
        statusCode = 404;
        message = "Data tidak ditemukan.";
        break;
      case "P2003": // foreign key tidak valid
        statusCode = 400;
        message = "Relasi tidak valid. Pastikan categoryId ada dan data tidak sedang dipakai.";
        break;
      default:
        statusCode = 500;
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = "Format data yang dikirim tidak sesuai.";
  } else if (err.type === "entity.parse.failed") { // body JSON rusak
    statusCode = 400;
    message = "Body request bukan JSON yang valid.";
  }

  // Error tak terduga: catat detailnya di server, tapi jangan bocorkan ke user.
  if (statusCode >= 500) {
    console.error(err);
    message = "Terjadi kesalahan pada server.";
  }

  sendError(res, statusCode, message, err.errors);
};
