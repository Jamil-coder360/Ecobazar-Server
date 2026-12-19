import { Router } from "express";
import multer from "multer";
import auth from "../../middleware/auth.js";
import bannerController from "./banner.controller.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });
const bannerUpload = upload.fields([
  { name: "desktopImage", maxCount: 1 },
  { name: "mobileImage", maxCount: 1 },
]);
const adminOnly = auth("admin", "super_admin", "sub_admin");

router.get("/", bannerController.getAllBanners);
router.get(
  "/placement/:placement",
  bannerController.getBannersByPlacement,
);
router.get("/:bannerId", bannerController.getBannerById);
router.post("/", adminOnly, bannerUpload, bannerController.createBanner);
router.patch(
  "/:bannerId/status",
  adminOnly,
  bannerController.updateBannerStatus,
);
router.patch(
  "/:bannerId",
  adminOnly,
  bannerUpload,
  bannerController.updateBanner,
);
router.delete("/:bannerId", adminOnly, bannerController.deleteBanner);

export default router;
