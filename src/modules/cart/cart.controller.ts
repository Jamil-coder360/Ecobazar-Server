import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import cartService from "./cart.service.js";

const sendCartResponse = (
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

const addItem = catchAsync(async (req: Request, res: Response) => {
  const quantity = Number(req.body.quantity);
  const productId =
    req.body.productId ?? req.body.product_id ?? req.body.id ?? req.body._id;

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new AppError(httpStatus.BAD_REQUEST, "Quantity must be positive");
  }

  if (typeof productId !== "string" || !productId.trim()) {
    throw new AppError(httpStatus.BAD_REQUEST, "Product ID is required");
  }

  const result = await cartService.addItem(req.user.userId, {
    ...req.body,
    productId: productId.trim(),
    optionValueId:
      req.body.optionValueId ?? req.body.variantId ?? undefined,
    quantity,
  });
  sendCartResponse(
    res,
    httpStatus.CREATED,
    "Cart item added successfully",
    result,
  );
});

const getMyCart = catchAsync(async (req: Request, res: Response) => {
  const result = await cartService.getMyCart(req.user.userId);
  sendCartResponse(
    res,
    httpStatus.OK,
    "Cart fetched successfully",
    result,
  );
});

const updateItemQuantity = catchAsync(
  async (req: Request, res: Response) => {
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new AppError(httpStatus.BAD_REQUEST, "Quantity must be positive");
    }

    const result = await cartService.updateItemQuantity(
      req.user.userId,
      req.params.itemId as string,
      quantity,
    );
    sendCartResponse(
      res,
      httpStatus.OK,
      "Cart item quantity updated successfully",
      result,
    );
  },
);

const removeItem = catchAsync(async (req: Request, res: Response) => {
  const result = await cartService.removeItem(
    req.user.userId,
    req.params.itemId as string,
  );
  sendCartResponse(
    res,
    httpStatus.OK,
    "Cart item removed successfully",
    result,
  );
});

const clearCart = catchAsync(async (req: Request, res: Response) => {
  const result = await cartService.clearCart(req.user.userId);
  sendCartResponse(
    res,
    httpStatus.OK,
    "Cart cleared successfully",
    result,
  );
});

const applyCoupon = catchAsync(async (req: Request, res: Response) => {
  if (typeof req.body.code !== "string" || !req.body.code.trim()) {
    throw new AppError(httpStatus.BAD_REQUEST, "Coupon code is required");
  }

  const result = await cartService.applyCoupon(
    req.user.userId,
    req.body.code.trim(),
  );
  sendCartResponse(
    res,
    httpStatus.OK,
    "Coupon applied successfully",
    result,
  );
});

const removeCoupon = catchAsync(async (req: Request, res: Response) => {
  const result = await cartService.removeCoupon(req.user.userId);
  sendCartResponse(
    res,
    httpStatus.OK,
    "Coupon removed successfully",
    result,
  );
});

export default {
  addItem,
  getMyCart,
  updateItemQuantity,
  removeItem,
  clearCart,
  applyCoupon,
  removeCoupon,
};