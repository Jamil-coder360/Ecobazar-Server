import { Router } from "express";
import auth from "../../middleware/auth.js";
import wishlistController from "./wishlist.controller.js";

const router = Router();
const authenticated = auth("user", "admin", "supper_admin", "sub_admin");

router.post("/", authenticated, wishlistController.addToWishlist);
router.get("/", authenticated, wishlistController.getMyWishlist);
router.delete(
  "/:productId",
  authenticated,
  wishlistController.removeFromWishlist,
);
router.delete("/", authenticated, wishlistController.clearWishlist);

export default router;