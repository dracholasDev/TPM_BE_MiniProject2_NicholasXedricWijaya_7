// Semua konfigurasi dibaca dari .env di satu tempat.
import "dotenv/config";

const DEFAULT_ORIGINS = [
  "http://127.0.0.1:5500", "http://localhost:5500", // VS Code Live Server
  "http://127.0.0.1:3000", "http://localhost:3000", // frontend yang disajikan Express
];

export const config = {
  port: Number(process.env.PORT) || 3000,
  corsOrigins: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : DEFAULT_ORIGINS,
};
