import { Router } from "express";
import auth from "../../middleware/auth.js";
import bannerController from "./banner.controller.js";

const router = Router();
const adminOnly = auth("admin", "super_admin", "sub_admin");

router.get("/", bannerController.getAllBanners);
router.get("/:bannerId", bannerController.getBannerById);
router.post("/", adminOnly, bannerController.createBanner);
router.patch("/:bannerId", adminOnly, bannerController.updateBanner);
router.delete("/:bannerId", adminOnly, bannerController.deleteBanner);

export default router;
