import { Router } from "express";
import multer from "multer";
import productController from "./product.controller.js";
import { uploadController } from "../uploads/uploads.controllers.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.array("images", 5), productController.createProduct);
router.post("/:productId/variants", productController.createVariant);
router.post(
  "/:productId/images",
  upload.array("images", 5),
  uploadController.uploadProductImages,
);
router.get("/", productController.getAllProducts);
router.get("/featured", productController.getFeaturedProducts);
router.get("/best-selling", productController.getBestSellingProducts);
router.get("/new-arrivals", productController.getNewArrivals);
router.get("/search", productController.searchProducts);
router.get("/low-stock", productController.getLowStockProducts);
router.get("/slug/:slug", productController.getProductBySlug);
router.get("/related/:productId", productController.getRelatedProducts);
router.get("/:productId/variants", productController.getProductVariants);
router.get(
  "/:productId/variants/:variantId",
  productController.getProductVariantById,
);
router.get("/:productId", productController.getProductById);
router.patch("/:productId/status", productController.updateProductStatus);
router.patch("/:productId/stock", productController.updateProductStock);
router.patch("/:productId/price", productController.updateProductPrice);
router.patch(
  "/:productId/variants/:variantId",
  productController.updateVariant,
);
router.patch(
  "/:productId",
  upload.array("images", 5),
  productController.updateProduct,
);
router.delete(
  "/:productId/variants/:variantId",
  productController.deleteVariant,
);
router.delete("/:productId", productController.deleteProduct);

export default router;