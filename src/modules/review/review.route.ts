import { Router } from "express";
import reviewController from "./review.controller.js";

const router = Router();

router.post("/reviews", reviewController.createReview);
router.get("/reviews", reviewController.getAllReviews);
router.get("/reviews/:reviewId", reviewController.getReviewById);
router.patch("/reviews/:reviewId", reviewController.updateReview);
router.delete("/reviews/:reviewId", reviewController.deleteReview);
router.get(
  "/products/:productId/reviews",
  reviewController.getProductReviews,
);
router.post("/reviews/:reviewId/reply", reviewController.replyToReview);
router.patch(
  "/reviews/:reviewId/status",
  reviewController.updateReviewStatus,
);

export default router;
