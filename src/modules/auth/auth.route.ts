import { Router } from "express";
import authController from "./auth.controller";
import auth from "../../middleware/auth";
import { Role } from '@prisma/client';

const router:Router = Router();

router.post("/login",authController.login);
router.patch('/change-password', 
    auth(Role.admin, Role.super_admin, Role.sub_admiin, Role.user),
     authController.changePassword);
router.post('/forget-password', authController.forgatePassword);
export const authRoutes = router;