import { Router } from "express";
import authController from "./auth.controller.js";
import auth from "../../middleware/auth.js";
import { Role } from "@prisma/client";

const router:Router = Router();

router.post("/login",authController.login);
router.post("/firebase", authController.firebaseLogin);
router.patch('/change-password', 
    auth(Role.admin, Role.super_admin, Role.sub_admin, Role.user),
     authController.changePassword);
router.post('/forget-password', authController.forgatePassword);
router.post(
  '/reset-password',
  auth(Role.admin, Role.super_admin, Role.sub_admin, Role.user),
  authController.resetPassword,
);
export const authRoutes = router;