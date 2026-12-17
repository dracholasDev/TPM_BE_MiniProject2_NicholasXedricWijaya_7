import { Router } from "express";
import {
  createPlant, deletePlant, getPlantById, getPlants, updatePlant,
} from "../controllers/plantController.js";
import { validateId, validatePlant } from "../middlewares/validator.js";

const router = Router();

// Urutan middleware: validasi dulu -> baru controller
router.get("/", getPlants);
router.get("/:id", validateId, getPlantById);
router.post("/", validatePlant(), createPlant);
router.put("/:id", validateId, validatePlant(), updatePlant);
router.patch("/:id", validateId, validatePlant({ partial: true }), updatePlant);
router.delete("/:id", validateId, deletePlant);

export default router;
