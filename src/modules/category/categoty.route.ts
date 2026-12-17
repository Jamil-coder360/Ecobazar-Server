import { Router } from "express";
import categoryController from "./category.controller.js";

const router = Router();

router.post("/", categoryController.createCategory);
router.get("/", categoryController.getAllCategories);
router.get("/slug/:slug", categoryController.getCategoryBySlug);
router.get("/:categoryId/products", categoryController.getCategoryProducts);
router.get("/:categoryId", categoryController.getCategoryById);
router.patch("/:categoryId", categoryController.updateCategory);
router.delete("/:categoryId", categoryController.deleteCategory);

export default router;