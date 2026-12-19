import type { Request, Response } from "express";
import httpStatus from "http-status";
import type { orderStatus } from "@prisma/client";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import orderService from "./order.service.js";

const orderStatuses: orderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "outForDelivery",
  "delivered",
  "canceled",
  "refunded",
];

const sendOrderResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, { statusCode, success: true, message, data });
};

const createOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await orderService.createOrder(
    req.user.userId as string,
    req.body,
  );
  sendOrderResponse(
    res,
    httpStatus.CREATED,
    "Order created successfully",
    result,
  );
});

const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const result = await orderService.getMyOrders(
    req.user.userId as string,
  );
  sendOrderResponse(
    res,
    httpStatus.OK,
    "Orders fetched successfully",
    result,
  );
});

const getAllOrders = catchAsync(async (_req: Request, res: Response) => {
  const result = await orderService.getAllOrders();
  sendOrderResponse(
    res,
    httpStatus.OK,
    "Orders fetched successfully",
    result,
  );
});

const getOrderReport = catchAsync(async (_req: Request, res: Response) => {
  const result = await orderService.getOrderReport();
  sendOrderResponse(
    res,
    httpStatus.OK,
    "Order report fetched successfully",
    result,
  );
});

const getOrderById = catchAsync(async (req: Request, res: Response) => {
  const role = req.user.role as string;
  const isAdmin = ["admin", "super_admin", "sub_admin"].includes(role);

  const result = await orderService.getOrderById(
    req.params.orderId as string,
    req.user.userId as string,
    isAdmin,
  );
  sendOrderResponse(
    res,
    httpStatus.OK,
    "Order fetched successfully",
    result,
  );
});

const updateOrderStatus = catchAsync(
  async (req: Request, res: Response) => {
    const status = req.body.status as orderStatus;

    if (!orderStatuses.includes(status)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid order status",
      );
    }

    const result = await orderService.updateOrderStatus(
      req.params.orderId as string,
      status,
    );
    sendOrderResponse(
      res,
      httpStatus.OK,
      "Order status updated successfully",
      result,
    );
  },
);

const deleteOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await orderService.deleteOrder(
    req.params.orderId as string,
  );
  sendOrderResponse(
    res,
    httpStatus.OK,
    "Order deleted successfully",
    result,
  );
});

export default {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderReport,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
