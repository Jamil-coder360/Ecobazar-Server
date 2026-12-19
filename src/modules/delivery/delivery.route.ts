import { Router } from "express";
import auth from "../../middleware/auth.js";
import deliveryController from "./delivery.controller.js";

const router = Router();
const adminOnly = auth("admin", "super_admin", "sub_admin");

router.get("/", deliveryController.getAllZones);
router.get("/admin/all", adminOnly, deliveryController.getAllZonesAdmin);
router.get("/:zoneId", deliveryController.getZoneById);
router.post("/", adminOnly, deliveryController.createZone);
router.patch("/:zoneId", adminOnly, deliveryController.updateZone);
router.delete("/:zoneId", adminOnly, deliveryController.deleteZone);

export default router;
