import { Router } from "express";
import categoryController from "./category.controller.js";
import { categoryImageUpload } from "../uploads/uploads.route.js";
import { uploadController } from "../uploads/uploads.controllers.js";

const router = Router();

router.post(
  "/",
  categoryImageUpload,
  uploadController.uploadCategoryImage,
  categoryController.createCategory,
);
router.get("/", categoryController.getAllCategories);
router.get("/slug/:slug", categoryController.getCategoryBySlug);
router.get("/:categoryId/products", categoryController.getCategoryProducts);
router.get("/:categoryId", categoryController.getCategoryById);
router.patch(
  "/:categoryId",
  categoryImageUpload,
  uploadController.uploadCategoryImage,
  categoryController.updateCategory,
);
router.delete("/:categoryId", categoryController.deleteCategory);

export default router;