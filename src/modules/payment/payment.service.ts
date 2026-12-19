import httpStatus from "http-status";
import type { PaymentStatus } from "@prisma/client";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type CreatePaymentPayload = {
  orderId: string;
  tranId?: string;
  paymentIntentId?: string;
};

const ensurePayment = async (paymentId: string) => {
  const payment = await prisma.payments.findFirst({
    where: { id: paymentId, isDeleted: false },
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, "Payment not found");
  }

  return payment;
};

const createPayment = async (
  userId: string,
  payload: CreatePaymentPayload,
) => {
  const order = await prisma.orders.findFirst({
    where: { id: payload.orderId, userId, isDeleted: false },
  });

  if (!order) {
    throw new AppError(httpStatus.NOT_FOUND, "Order not found");
  }

  const existing = await prisma.payments.findUnique({
    where: { orderId: payload.orderId },
  });

  if (existing && !existing.isDeleted) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Payment already exists for this order",
    );
  }

  if (existing) {
    return prisma.payments.update({
      where: { id: existing.id },
      data: {
        userId,
        amount: order.totalPrice,
        tranId: payload.tranId ?? null,
        paymentIntentId: payload.paymentIntentId ?? null,
        status: "pending",
        paymentAt: null,
        isDeleted: false,
      },
    });
  }

  return prisma.payments.create({
    data: {
      orderId: order.id,
      userId,
      amount: order.totalPrice,
      tranId: payload.tranId ?? null,
      paymentIntentId: payload.paymentIntentId ?? null,
    },
  });
};

const getMyPayments = async (userId: string) =>
  prisma.payments.findMany({
    where: { userId, isDeleted: false },
    include: { order: true },
    orderBy: { createdAt: "desc" },
  });

const getAllPayments = async () =>
  prisma.payments.findMany({
    where: { isDeleted: false },
    include: { order: true, user: true },
    orderBy: { createdAt: "desc" },
  });

const getPaymentById = async (
  paymentId: string,
  userId: string,
  isAdmin: boolean,
) => {
  const payment = await prisma.payments.findFirst({
    where: {
      id: paymentId,
      isDeleted: false,
      ...(isAdmin ? {} : { userId }),
    },
    include: { order: true, user: true },
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, "Payment not found");
  }

  return payment;
};

const updatePaymentStatus = async (
  paymentId: string,
  status: PaymentStatus,
) => {
  const payment = await ensurePayment(paymentId);

  await prisma.$transaction([
    prisma.payments.update({
      where: { id: paymentId },
      data: {
        status,
        ...(status === "paid" ? { paymentAt: new Date() } : {}),
      },
    }),
    ...(payment.orderId
      ? [
          prisma.orders.update({
            where: { id: payment.orderId },
            data: { isPaid: status === "paid" },
          }),
        ]
      : []),
  ]);

  return prisma.payments.findUnique({ where: { id: paymentId } });
};

const deletePayment = async (paymentId: string) => {
  await ensurePayment(paymentId);

  return prisma.payments.update({
    where: { id: paymentId },
    data: { isDeleted: true },
  });
};

export default {
  createPayment,
  getMyPayments,
  getAllPayments,
  getPaymentById,
  updatePaymentStatus,
  deletePayment,
};
