import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import wishlistService from "./wishlist.service.js";
import AppError from "../../middleware/apperror.js";

const sendWishlistResponse = (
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

const addToWishlist = catchAsync(async (req: Request, res: Response) => {
  const productId =
    req.body.productId ?? req.body.product_id ?? req.body.id ?? req.body._id;

  if (typeof productId !== "string" || !productId.trim()) {
    throw new AppError(httpStatus.BAD_REQUEST, "Product ID is required");
  }

  const result = await wishlistService.addToWishlist(
    req.user.userId,
    productId.trim(),
  );
  sendWishlistResponse(
    res,
    httpStatus.CREATED,
    "Product added to wishlist",
    result,
  );
});

const getMyWishlist = catchAsync(async (req: Request, res: Response) => {
  const result = await wishlistService.getMyWishlist(req.user.userId);
  sendWishlistResponse(
    res,
    httpStatus.OK,
    "Wishlist fetched successfully",
    result,
  );
});

const removeFromWishlist = catchAsync(
  async (req: Request, res: Response) => {
    const result = await wishlistService.removeFromWishlist(
      req.user.userId,
      req.params.productId as string,
    );
    sendWishlistResponse(
      res,
      httpStatus.OK,
      "Product removed from wishlist",
      result,
    );
  },
);

const clearWishlist = catchAsync(async (req: Request, res: Response) => {
  const result = await wishlistService.clearWishlist(req.user.userId);
  sendWishlistResponse(
    res,
    httpStatus.OK,
    "Wishlist cleared successfully",
    result,
  );
});

export default {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  clearWishlist,
};