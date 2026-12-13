import { Router } from "express";
import authController from "./auth.controller.js";
import auth from "../../middleware/auth.js";
import { Role } from "../../generated/prisma/client.js";

const router:Router = Router();

router.post("/login",authController.login);
router.patch('/change-password', 
    auth(Role.admin, Role.supper_admin, Role.sub_admin, Role.user),
     authController.changePassword);
router.post('/forget-password', authController.forgatePassword);
export const authRoutes = router;