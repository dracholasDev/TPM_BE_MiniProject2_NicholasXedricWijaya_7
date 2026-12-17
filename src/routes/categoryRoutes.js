import { Router } from "express";
import {
  createCategory, deleteCategory, getCategories, getCategoryById, updateCategory,
} from "../controllers/categoryController.js";
import { validateCategory, validateId } from "../middlewares/validator.js";

const router = Router();

router.get("/", getCategories);
router.get("/:id", validateId, getCategoryById);
router.post("/", validateCategory(), createCategory);
router.put("/:id", validateId, validateCategory(), updateCategory);
router.patch("/:id", validateId, validateCategory({ partial: true }), updateCategory);
router.delete("/:id", validateId, deleteCategory);

export default router;
