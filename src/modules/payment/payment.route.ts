
import { Router } from "express";
import auth from "../../middleware/auth.js";
import paymentController from "./payment.controller.js";

const router = Router();

const authenticated = auth(
  "user",
  "admin",
  "super_admin",
  "sub_admin",
);

const adminOnly = auth("admin", "super_admin", "sub_admin");

router.post("/webhook", paymentController.handleWebhook);

router.post("/", authenticated, paymentController.createPayment);

router.get("/", authenticated, paymentController.getMyPayments);

// Must be before /:paymentId
router.get(
  "/verify-session",
  authenticated,
  paymentController.verifyCheckoutSession,
);

router.get("/admin/all", adminOnly, paymentController.getAllPayments);

router.get(
  "/:paymentId",
  authenticated,
  paymentController.getPaymentById,
);

router.patch(
  "/:paymentId/status",
  adminOnly,
  paymentController.updatePaymentStatus,
);

router.delete(
  "/:paymentId",
  adminOnly,
  paymentController.deletePayment,
);

export default router;
