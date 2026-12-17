// server.js : menyalakan server (dipisah dari app.js supaya app mudah diuji).
import app from "./app.js";
import { config } from "./src/config/app.config.js";
import prisma from "./src/utils/prismaClient.js";

const server = app.listen(config.port, () => {
  console.log(`Server berjalan di http://localhost:${config.port}`);
});

// Tutup koneksi database dengan rapi saat server dihentikan (Ctrl+C)
const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
