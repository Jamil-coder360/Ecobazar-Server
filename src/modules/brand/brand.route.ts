import { Router } from "express";
import brandController from "./brand.controller.js";

const router = Router();

router.post("/", brandController.createBrand);
router.get("/", brandController.getAllBrands);
router.get("/:brandId/products", brandController.getBrandProducts);
router.get("/:brandId", brandController.getBrandById);
router.patch("/:brandId", brandController.updateBrand);
router.delete("/:brandId", brandController.deleteBrand);

export default router;