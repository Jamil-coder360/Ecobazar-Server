import {Router} from "express";
import { saleProductController } from "./saleProduct.controller.js";

const router = Router();

// Public
router.get("/", saleProductController.getSaleProducts);

// Admin only
router.put(
  "/",
  // তোমার existing admin authentication middleware এখানে বসবে
  saleProductController.saveSaleProducts,
);
router.patch("/:productId", saleProductController.updateSaleProduct);
router.delete("/:productId", saleProductController.cancelSaleProduct);

export default router;