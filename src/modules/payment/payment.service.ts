import httpStatus from "http-status";
import type { PaymentStatus } from "@prisma/client";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";
import config from "../../config/index.js";
import Stripe from "stripe";

type CreatePaymentPayload = {
  orderId: string;
  tranId?: string;
  paymentIntentId?: string;
};

const getStripe = () => {
  if (!config.stripe_secret_key) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Stripe is not configured",
    );
  }

  return new Stripe(config.stripe_secret_key);
};

const createCheckoutSession = async (
  order: { id: string; orderNumber: string; totalPrice: number },
  paymentId: string,
) => {
  const stripe = getStripe();
  const clientOrigin = config.client_origin || "http://localhost:3000";
  const successUrl =
    config.stripe_success_url ||
    `${clientOrigin}/payment-success?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl =
    config.stripe_cancel_url || `${clientOrigin}/checkout`;

  return stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: order.id,
    customer_creation: "always",
    metadata: {
      orderId: order.id,
      paymentId,
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: config.stripe_currency,
          unit_amount: Math.round(order.totalPrice * 100),
          product_data: {
            name: `Order ${order.orderNumber}`,
          },
        },
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
  });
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

  if (existing && !existing.isDeleted && existing.status !== "pending") {
    throw new AppError(
      httpStatus.CONFLICT,
      "Payment already exists for this order",
    );
  }

  let payment;

  if (existing && !existing.isDeleted) {
    payment = await prisma.payments.update({
      where: { id: existing.id },
      data: {
        amount: order.totalPrice,
        tranId: payload.tranId ?? existing.tranId,
        paymentIntentId:
          payload.paymentIntentId ?? existing.paymentIntentId,
      },
    });
  } else if (existing) {
    payment = await prisma.payments.update({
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
  } else {
    payment = await prisma.payments.create({
      data: {
        orderId: order.id,
        userId,
        amount: order.totalPrice,
        tranId: payload.tranId ?? null,
        paymentIntentId: payload.paymentIntentId ?? null,
      },
    });
  }

  let checkoutSession;

  if (payment.paymentIntentId) {
    try {
      checkoutSession = await getStripe().checkout.sessions.retrieve(
        payment.paymentIntentId,
      );
    } catch {
      checkoutSession = null;
    }
  }

  if (!checkoutSession || checkoutSession.status !== "open") {
    checkoutSession = await createCheckoutSession(order, payment.id);
    payment = await prisma.payments.update({
      where: { id: payment.id },
      data: { paymentIntentId: checkoutSession.id },
    });
  }

  return {
    ...payment,
    checkoutUrl: checkoutSession.url,
  };
};

const handleWebhook = async (rawBody: Buffer, signature: string) => {
  if (!config.stripe_webhook_secret) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Stripe webhook is not configured",
    );
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      rawBody,
      signature,
      config.stripe_webhook_secret,
    );
  } catch (error) {
    if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid Stripe webhook signature",
      );
    }

    throw error;
  }

  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.async_payment_succeeded" &&
    event.type !== "checkout.session.async_payment_failed"
  ) {
    return;
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const paymentId = session.metadata?.paymentId;
  const orderId = session.metadata?.orderId ?? session.client_reference_id;

  if (!paymentId && !orderId) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Stripe session metadata is missing",
    );
  }

  const payment = await prisma.payments.findFirst({
    where: {
      ...(paymentId ? { id: paymentId } : {}),
      ...(orderId ? { orderId } : {}),
      isDeleted: false,
    },
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, "Payment not found");
  }

  const status =
    event.type === "checkout.session.async_payment_failed"
      ? "failed"
      : event.type === "checkout.session.async_payment_succeeded" ||
          session.payment_status === "paid"
        ? "paid"
        : "pending";

  await prisma.$transaction([
    prisma.payments.update({
      where: { id: payment.id },
      data: {
        status,
        paymentIntentId: session.id,
        tranId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : payment.tranId,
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




const verifyCheckoutSession = async (
  sessionId: string,
  userId: string,
) => {
  if (!sessionId || !sessionId.startsWith("cs_")) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Invalid Stripe checkout session ID",
    );
  }

  // Retrieve the actual session from Stripe
  const session = await getStripe().checkout.sessions.retrieve(sessionId);

  const paymentId = session.metadata?.paymentId;
  const orderId = session.metadata?.orderId ?? session.client_reference_id;

  if (!paymentId || !orderId) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Stripe session metadata is missing",
    );
  }

  // Verify payment belongs to the logged-in user
  const payment = await prisma.payments.findFirst({
    where: {
      id: paymentId,
      orderId,
      userId,
      isDeleted: false,
    },
  });

  if (!payment) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Payment not found for this user",
    );
  }

  // Make sure this is the session created for this payment
  if (payment.paymentIntentId !== session.id) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Stripe session does not match this payment",
    );
  }

  // Verify amount and currency
  const expectedAmount = Math.round(Number(payment.amount) * 100);

  if (
    session.amount_total !== expectedAmount ||
    session.currency?.toLowerCase() !== config.stripe_currency.toLowerCase()
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Payment amount or currency does not match",
    );
  }

  // Payment is not completed yet
  if (session.payment_status !== "paid") {
    return {
      status: session.status === "expired" ? "failed" : "pending",
      orderId: payment.orderId,
      paymentId: payment.id,
      message: "Payment has not been confirmed yet",
    };
  }


if (!payment.orderId) {
  throw new AppError(
    httpStatus.BAD_REQUEST,
    "Payment is not linked to an order",
  );
}

await prisma.$transaction([
  prisma.payments.update({
    where: { id: payment.id },
    data: {
      status: "paid",
      paymentAt: payment.paymentAt ?? new Date(),
      tranId:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : payment.tranId,
    },
  }),

  prisma.orders.update({
    where: { id: payment.orderId },
    data: { isPaid: true },
  }),
]);


  // Stripe confirms payment: synchronize database
  // await prisma.$transaction([
  //   prisma.payments.update({
  //     where: { id: payment.id },
  //     data: {
  //       status: "paid",
  //       paymentAt: payment.paymentAt ?? new Date(),
  //       tranId:
  //         typeof session.payment_intent === "string"
  //           ? session.payment_intent
  //           : payment.tranId,
  //     },
  //   }),
  //   // prisma.orders.update({
  //   //   where: { id: payment.orderId },
  //   //   data: { isPaid: true },
  //   // }),




  // ]);

  return {
    status: "paid",
    orderId: payment.orderId,
    paymentId: payment.id,
    message: "Payment verified successfully",
  };
};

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
  handleWebhook,
  getMyPayments,
  verifyCheckoutSession,
  getAllPayments,
  getPaymentById,
  updatePaymentStatus,
  deletePayment,
};
