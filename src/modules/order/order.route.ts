import { Router } from "express";
import auth from "../../middleware/auth.js";
import orderController from "./order.controller.js";

const router = Router();
const authenticated = auth("user", "admin", "super_admin", "sub_admin");
const adminOnly = auth("admin", "super_admin", "sub_admin");

router.post("/", authenticated, orderController.createOrder);
router.get("/my", authenticated, orderController.getMyOrders);
router.get("/admin/all", adminOnly, orderController.getAllOrders);
router.get("/report", adminOnly, orderController.getOrderReport);
router.get("/:orderId", authenticated, orderController.getOrderById);
router.patch(
  "/:orderId/status",
  adminOnly,
  orderController.updateOrderStatus,
);
router.delete("/:orderId", adminOnly, orderController.deleteOrder);

export default router;
