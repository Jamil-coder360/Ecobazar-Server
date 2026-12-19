import { Router } from "express";
import auth from "../../middleware/auth.js";
import reportController from "./report.controller.js";

const router = Router();
const authenticated = auth("user", "admin", "super_admin", "sub_admin");
const adminOnly = auth("admin", "super_admin", "sub_admin");

router.post("/", authenticated, reportController.createReport);
router.get("/my", authenticated, reportController.getMyReports);
router.get("/admin/all", adminOnly, reportController.getAllReports);
router.get("/:reportId", authenticated, reportController.getReportById);
router.patch(
  "/:reportId/status",
  adminOnly,
  reportController.updateReportStatus,
);

export default router;
