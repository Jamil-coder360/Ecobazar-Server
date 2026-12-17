import { Router } from "express";
import auth from "../../middleware/auth.js";
import cartController from "./cart.controller.js";

const router = Router();
const authenticated = auth("user", "admin", "supper_admin", "sub_admin");

router.post("/items", authenticated, cartController.addItem);
router.get("/", authenticated, cartController.getMyCart);
router.patch(
  "/items/:itemId",
  authenticated,
  cartController.updateItemQuantity,
);
router.delete(
  "/items/:itemId",
  authenticated,
  cartController.removeItem,
);
router.delete("/", authenticated, cartController.clearCart);
router.post("/apply-coupon", authenticated, cartController.applyCoupon);
router.delete("/remove-coupon", authenticated, cartController.removeCoupon);

export default router;