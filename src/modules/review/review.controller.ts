import type { Request, Response } from "express";
import httpStatus from "http-status";
import type { ReviewStatus } from "@prisma/client";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import reviewService from "./review.service.js";

const sendReviewResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, {
    statusCode,
    success: true,
    message,
    data,
  });
};

const createReview = catchAsync(async (req: Request, res: Response) => {
  const { userId, productId, orderId, rating } = req.body;

  if (
    typeof userId !== "string" ||
    !userId.trim() ||
    typeof productId !== "string" ||
    !productId.trim() ||
    typeof orderId !== "string" ||
    !orderId.trim()
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "userId, productId and orderId are required",
    );
  }

  if (
    typeof rating !== "number" ||
    !Number.isFinite(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "rating must be a number between 1 and 5",
    );
  }

  const result = await reviewService.createReview(req.body);
  sendReviewResponse(
    res,
    httpStatus.CREATED,
    "Review created successfully",
    result,
  );
});

const getAllReviews = catchAsync(async (_req: Request, res: Response) => {
  const result = await reviewService.getAllReviews();
  sendReviewResponse(
    res,
    httpStatus.OK,
    "Reviews fetched successfully",
    result,
  );
});

const getReviewById = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.getReviewById(
    req.params.reviewId as string,
  );
  sendReviewResponse(
    res,
    httpStatus.OK,
    "Review fetched successfully",
    result,
  );
});

const updateReview = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.updateReview(
    req.params.reviewId as string,
    req.body,
  );
  sendReviewResponse(
    res,
    httpStatus.OK,
    "Review updated successfully",
    result,
  );
});

const deleteReview = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.deleteReview(
    req.params.reviewId as string,
  );
  sendReviewResponse(
    res,
    httpStatus.OK,
    "Review deleted successfully",
    result,
  );
});

const getProductReviews = catchAsync(
  async (req: Request, res: Response) => {
    const result = await reviewService.getProductReviews(
      req.params.productId as string,
    );
    sendReviewResponse(
      res,
      httpStatus.OK,
      "Product reviews fetched successfully",
      result,
    );
  },
);

const replyToReview = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.body.reply !== "string" || !req.body.reply.trim()) {
    throw new AppError(httpStatus.BAD_REQUEST, "Reply is required");
  }

  const result = await reviewService.replyToReview(
    req.params.reviewId as string,
    req.body.reply.trim(),
  );
  sendReviewResponse(
    res,
    httpStatus.OK,
    "Review replied successfully",
    result,
  );
});

const updateReviewStatus = catchAsync(
  async (req: Request, res: Response) => {
    const status = req.body.status;

    if (
      status !== "pending" &&
      status !== "approved" &&
      status !== "rejected"
    ) {
      throw new AppError(httpStatus.BAD_REQUEST, "Invalid review status");
    }

    const result = await reviewService.updateReviewStatus(
      req.params.reviewId as string,
      status as ReviewStatus,
    );
    sendReviewResponse(
      res,
      httpStatus.OK,
      "Review status updated successfully",
      result,
    );
  },
);

export default {
  createReview,
  getAllReviews,
  getReviewById,
  updateReview,
  deleteReview,
  getProductReviews,
  replyToReview,
  updateReviewStatus,
};
