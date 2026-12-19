import { Router } from "express";
import auth from "../../middleware/auth.js";
import addressController from "./address.controller.js";

const router = Router();
const authenticated = auth("user", "admin", "super_admin", "sub_admin");

router.post("/", authenticated, addressController.createAddress);
router.get("/", authenticated, addressController.getMyAddresses);
router.get("/:addressId", authenticated, addressController.getAddressById);
router.patch("/:addressId", authenticated, addressController.updateAddress);
router.delete("/:addressId", authenticated, addressController.deleteAddress);

export default router;
