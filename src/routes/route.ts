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
import bannerRouter from "../modules/banner/banner.route.js";
import addressRouter from "../modules/address/address.route.js";
import deliveryRouter from "../modules/delivery/delivery.route.js";
import subCategoryRouter from "../modules/subCategory/subcategory.route.js";
import paymentRouter from "../modules/payment/payment.route.js";
import orderRouter from "../modules/order/order.route.js";
import reportRouter from "../modules/report/report.route.js";
import saleProductRouter from "../modules/saleProduct/saleProdut.Route.js";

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
  {
    path: "/banners",
    route: bannerRouter,
  },
  {
    path: "/addresses",
    route: addressRouter,
  },
  {
    path: "/delivery-zones",
    route: deliveryRouter,
  },
  {
    path: "/subcategories",
    route: subCategoryRouter,
  },
  {
    path: "/payments",
    route: paymentRouter,
  },
  {
    path: "/orders",
    route: orderRouter,
  },
  {
    path: "/reports",
    route: reportRouter,
  },
  {
    path: "/sale-products",
    route: saleProductRouter,
  },
];

moduleRoutes.forEach(({ path, route }) => router.use(path, route));

export default router;
