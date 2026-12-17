// app.js : merakit aplikasi Express (middleware + route). Belum menyalakan server.
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { config } from "./src/config/app.config.js";
import { errorHandler, notFoundHandler } from "./src/middlewares/errorHandler.js";
import routes from "./src/routes/index.js";

const app = express();

app.use(cors({ origin: config.corsOrigins })); // izinkan frontend di origin lain (mis. Live Server :5500)
app.use(express.json());                        // baca body JSON -> req.body

// Bonus: sajikan frontend di http://localhost:3000 (opsional, Live Server tetap bisa dipakai)
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
app.use(express.static(publicDir));

app.use("/api", routes);

// Dua middleware ini HARUS paling bawah.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
