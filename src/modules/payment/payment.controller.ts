import type { Request, Response } from "express";
import httpStatus from "http-status";
import type { PaymentStatus } from "@prisma/client";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import paymentService from "./payment.service.js";

const paymentStatuses: PaymentStatus[] = ["pending", "paid", "failed", "refunded"];

const sendPaymentResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, { statusCode, success: true, message, data });
};

const createPayment = catchAsync(async (req: Request, res: Response) => {
  const result = await paymentService.createPayment(
    req.user.userId as string,
    req.body,
  );
  sendPaymentResponse(
    res,
    httpStatus.CREATED,
    "Payment created successfully",
    result,
  );
});

const handleWebhook = catchAsync(async (req: Request, res: Response) => {
  const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
  const signature = req.headers["stripe-signature"];

  if (!rawBody || typeof signature !== "string") {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Stripe webhook signature is required",
    );
  }

  await paymentService.handleWebhook(rawBody, signature);
  res.status(httpStatus.OK).json({ received: true });
});

const getMyPayments = catchAsync(async (req: Request, res: Response) => {
  const result = await paymentService.getMyPayments(
    req.user.userId as string,
  );
  sendPaymentResponse(
    res,
    httpStatus.OK,
    "Payments fetched successfully",
    result,
  );
});

const getAllPayments = catchAsync(async (_req: Request, res: Response) => {
  const result = await paymentService.getAllPayments();
  sendPaymentResponse(
    res,
    httpStatus.OK,
    "Payments fetched successfully",
    result,
  );
});


const verifyCheckoutSession = catchAsync(
  async (req: Request, res: Response) => {
    const sessionId = String(req.query.session_id || "");

    if (!sessionId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Stripe session_id is required",
      );
    }

    const result = await paymentService.verifyCheckoutSession(
      sessionId,
      req.user.userId as string,
    );

    sendPaymentResponse(
      res,
      httpStatus.OK,
      "Payment verification completed",
      result,
    );
  },
);


const getPaymentById = catchAsync(async (req: Request, res: Response) => {
  const role = req.user.role as string;
  const isAdmin = ["admin", "super_admin", "sub_admin"].includes(role);

  const result = await paymentService.getPaymentById(
    req.params.paymentId as string,
    req.user.userId as string,
    isAdmin,
  );
  sendPaymentResponse(
    res,
    httpStatus.OK,
    "Payment fetched successfully",
    result,
  );
});

const updatePaymentStatus = catchAsync(
  async (req: Request, res: Response) => {
    const status = req.body.status as PaymentStatus;

    if (!paymentStatuses.includes(status)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "status must be pending, paid, failed, or refunded",
      );
    }

    const result = await paymentService.updatePaymentStatus(
      req.params.paymentId as string,
      status,
    );
    sendPaymentResponse(
      res,
      httpStatus.OK,
      "Payment status updated successfully",
      result,
    );
  },
);

const deletePayment = catchAsync(async (req: Request, res: Response) => {
  const result = await paymentService.deletePayment(
    req.params.paymentId as string,
  );
  sendPaymentResponse(
    res,
    httpStatus.OK,
    "Payment deleted successfully",
    result,
  );
});

export default {
  createPayment,
  handleWebhook,
  getMyPayments,
  getAllPayments,
  getPaymentById,
  updatePaymentStatus,
  deletePayment,
  verifyCheckoutSession,
};
