import { Router } from "express";
import productRouter from "../modules/product/product.route.js";
import categoryRouter from "../modules/category/categoty.route.js";
import brandRouter from "../modules/brand/brand.route.js";
import reviewRouter from "../modules/review/review.route.js";
import wishlistRouter from "../modules/wishlist/wishlist.route.js";
import cartRouter from "../modules/cart/cart.route.js";
import uploadsRoute from "../modules/uploads/uploads.route.js";
import userRouter from "../modules/user/user.route.js";
import { authRoutes } from "../modules/auth/auth.route.js";
import { otpRoutes } from "../modules/otp/otp.route.js";
import { contentRouter } from "../modules/content/content.route.js";
import { notificationRoute } from "../modules/notification/notification.route.js";

const router = Router();

const moduleRoutes = [
  {
    path: "/products",
    route: productRouter,
  },
  {
    path: "/categories",
    route: categoryRouter,
  },
  {
    path: "/brands",
    route: brandRouter,
  },
  {
    path: "/",
    route: reviewRouter,
  },
  {
    path: "/wishlist",
    route: wishlistRouter,
  },
  {
    path: "/cart",
    route: cartRouter,
  },
  {
    path: "/uploads",
    route: uploadsRoute,
  },
  {
    path: "/users",
    route: userRouter,
  },
  {
    path: "/auth",
    route: authRoutes,
  },
  {
    path: "/otp",
    route: otpRoutes,
  },
  {
    path: "/content",
    route: contentRouter,
  },
  {
    path: "/notifications",
    route: notificationRoute,
  },
];

moduleRoutes.forEach(({ path, route }) => router.use(path, route));

export default router;
