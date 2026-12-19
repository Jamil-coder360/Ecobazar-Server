import { Router } from "express";
import auth from "../../middleware/auth.js";
import subCategoryController from "./subcategory.controller.js";

const router = Router();
const adminOnly = auth("admin", "super_admin", "sub_admin");

router.get("/", subCategoryController.getAllSubCategories);
router.get(
  "/category/:categoryId",
  subCategoryController.getSubCategoriesByCategory,
);
router.get(
  "/:subCategoryId/products",
  subCategoryController.getSubCategoryProducts,
);
router.get("/:subCategoryId", subCategoryController.getSubCategoryById);
router.post("/", adminOnly, subCategoryController.createSubCategory);
router.patch(
  "/:subCategoryId",
  adminOnly,
  subCategoryController.updateSubCategory,
);
router.delete(
  "/:subCategoryId",
  adminOnly,
  subCategoryController.deleteSubCategory,
);

export default router;
