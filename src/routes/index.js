import { Router } from "express";
import categoryRoutes from "./categoryRoutes.js";
import plantRoutes from "./plantRoutes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ success: true, message: "API berjalan." }));
router.use("/categories", categoryRoutes);
router.use("/plants", plantRoutes);

export default router;
