import httpStatus from "http-status";
import type { orderStatus } from "@prisma/client";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type CreateOrderPayload = {
  addressId: string;
  couponCode?: string;
  note?: string;
  items?: Array<{
    productId?: string;
    id?: string;
    optionValueId?: string;
    quantity: number;
  }>;
  cartItems?: Array<{
    productId?: string;
    id?: string;
    optionValueId?: string;
    quantity: number;
  }>;
};

type CheckoutItem = {
  productId: string;
  optionValueId: string | null;
  quantity: number;
  price: number;
  product: {
    id: string;
    name: string;
    stock: number;
    status: boolean;
    isDeleted: boolean;
  };
  optionValue:
    | {
        isDeleted: boolean;
        quantity: number;
        price: number;
        productOption: {
          product: { id: string } | null;
        } | null;
      }
    | null;
};

const generateOrderNumber = () =>
  `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

const ensureOrder = async (orderId: string) => {
  const order = await prisma.orders.findFirst({
    where: { id: orderId, isDeleted: false },
  });

  if (!order) {
    throw new AppError(httpStatus.NOT_FOUND, "Order not found");
  }

  return order;
};

const createOrder = async (
  userId: string,
  payload: CreateOrderPayload,
) => {
  const [address, cart] = await Promise.all([
    prisma.address.findFirst({
      where: { id: payload.addressId, userId },
      include: { zone: true },
    }),
    prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
            optionValue: {
              include: {
                productOption: {
                  include: { product: true },
                },
              },
            },
          },
        },
      },
    }),
  ]);

  if (!address) {
    throw new AppError(httpStatus.NOT_FOUND, "Address not found");
  }

  if (
    !address.zone ||
    address.zone.isDeleted ||
    !address.zone.status
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Delivery zone is unavailable",
    );
  }

 let checkoutItems: CheckoutItem[] = (cart?.items ?? []).map((item) => {
  const product =
    item.product ?? item.optionValue?.productOption?.product;

  const productId = item.productId ?? product?.id;

  if (!productId || !product) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Cart item has no valid product",
    );
  }

  return {
    ...item,
    productId,
    product,
  };
});

  const submittedItems =
    payload.items?.length ? payload.items : payload.cartItems;

  if (checkoutItems.length === 0 && submittedItems?.length) {
    const requestedItems = submittedItems.map((item) => ({
      productId: item.productId ?? item.id,
      optionValueId: item.optionValueId,
      quantity: Number(item.quantity),
    }));

    if (
      requestedItems.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0,
      )
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid checkout items",
      );
    }

    const products = await prisma.products.findMany({
      where: {
        id: { in: requestedItems.map((item) => item.productId as string) },
        isDeleted: false,
      },
    });
    const optionValues = await prisma.productOptionValue.findMany({
      where: {
        id: {
          in: requestedItems
            .map((item) => item.optionValueId)
            .filter((id): id is string => Boolean(id)),
        },
        isDeleted: false,
      },
      include: {
        productOption: {
          include: { product: true },
        },
      },
    });

    checkoutItems = requestedItems.map((item) => {
      const product = products.find(
        (candidate) => candidate.id === item.productId,
      );
      const optionValue = optionValues.find(
        (candidate) => candidate.id === item.optionValueId,
      );

      if (!product) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "One or more checkout products are unavailable",
        );
      }

      return {
        productId: product.id,
        optionValueId: item.optionValueId ?? null,
        quantity: item.quantity,
        price: optionValue?.price ?? product.price,
        product,
        optionValue: optionValue ?? null,
      };
    });
  }

  if (checkoutItems.length === 0) {
    throw new AppError(httpStatus.BAD_REQUEST, "Cart is empty");
  }

  let subtotal = 0;

  for (const item of checkoutItems) {
    if (!item.product || item.product.isDeleted || !item.product.status) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "One or more cart products are unavailable",
      );
    }

    if (item.product.stock < item.quantity) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Insufficient stock for ${item.product.name}`,
      );
    }

    if (item.optionValueId) {
      const optionValue = item.optionValue;

      if (
        !optionValue ||
        optionValue.isDeleted ||
        optionValue.quantity < item.quantity ||
        optionValue.productOption?.product?.id !== item.productId
      ) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "One or more cart options are unavailable",
        );
      }
    }

    subtotal += item.price * item.quantity;
  }

  let coupon = null;

  if (payload.couponCode) {
    coupon = await prisma.coupons.findFirst({
      where: {
        code: payload.couponCode.trim(),
        isActive: true,
        isDeleted: false,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
    });

    if (!coupon) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Coupon not found or expired",
      );
    }

    const [couponUsageCount, userUsageCount] = await Promise.all([
      prisma.couponUsage.count({
        where: { couponId: coupon.id },
      }),
      prisma.couponUsage.count({
        where: { couponId: coupon.id, userId },
      }),
    ]);

    if (
      couponUsageCount >= coupon.usePerCoupon ||
      userUsageCount >= coupon.usePerUser
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Coupon usage limit reached",
      );
    }
  }

  let discount = 0;

  if (coupon) {
    discount =
      coupon.type === "percentage"
        ? (subtotal * coupon.discount) / 100
        : coupon.discount;
  }

  const totalPrice =
    Math.max(0, subtotal - discount) + address.zone.deliveryFee;
  const orderNumber = generateOrderNumber();

  const operations = [
    prisma.orders.create({
      data: {
        orderNumber,
        totalPrice,
        addressId: address.id,
        userId,
        couponId: coupon?.id,
        note: payload.note,
        payments: {
          create: {
            userId,
            amount: totalPrice,
          },
        },
        orderItems: {
          create: checkoutItems.map((item) => ({
            productId: item.productId,
            optionValueId: item.optionValueId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    }),
    ...checkoutItems.map((item) =>
      prisma.products.update({
        where: { id: item.productId as string },
        data: { stock: { decrement: item.quantity } },
      }),
    ),
    ...checkoutItems
      .filter((item) => item.optionValueId)
      .map((item) =>
        prisma.productOptionValue.update({
          where: { id: item.optionValueId as string },
          data: { quantity: { decrement: item.quantity } },
        }),
      ),
    ...(cart
      ? [prisma.cartItem.deleteMany({ where: { cartId: cart.id } })]
      : []),
    ...(coupon
      ? [
          prisma.couponUsage.create({
            data: { couponId: coupon.id, userId },
          }),
        ]
      : []),
  ];

  await prisma.$transaction(operations);

  const order = await prisma.orders.findUnique({
    where: { orderNumber },
    include: {
      orderItems: {
        include: { product: true, optionValue: true },
      },
      shippingAddress: { include: { zone: true } },
      coupons: true,
      payments: true,
    },
  });

  if (!order) {
    throw new AppError(httpStatus.INTERNAL_SERVER_ERROR, "Order creation failed");
  }

  return order;
};

const getMyOrders = async (userId: string) =>
  prisma.orders.findMany({
    where: { userId, isDeleted: false },
    include: {
      orderItems: { include: { product: true, optionValue: true } },
      shippingAddress: { include: { zone: true } },
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

const getAllOrders = async () =>
  prisma.orders.findMany({
    where: { isDeleted: false },
    include: {
      user: true,
      orderItems: { include: { product: true, optionValue: true } },
      shippingAddress: { include: { zone: true } },
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

const getOrderReport = async () => {
  const [
    orderSummary,
    paidOrderSummary,
    paidOrderCount,
    unpaidOrderCount,
    statusSummary,
  ] = await Promise.all([
    prisma.orders.aggregate({
      where: { isDeleted: false },
      _count: { id: true },
      _sum: { totalPrice: true },
    }),
    prisma.orders.aggregate({
      where: { isDeleted: false, isPaid: true },
      _sum: { totalPrice: true },
    }),
    prisma.orders.count({
      where: { isDeleted: false, isPaid: true },
    }),
    prisma.orders.count({
      where: { isDeleted: false, isPaid: false },
    }),
    prisma.orders.groupBy({
      by: ["status"],
      where: { isDeleted: false },
      _count: { _all: true },
    }),
  ]);

  return {
    totalOrders: orderSummary._count.id,
    totalOrderValue: orderSummary._sum.totalPrice ?? 0,
    totalRevenue: paidOrderSummary._sum.totalPrice ?? 0,
    paidOrders: paidOrderCount,
    unpaidOrders: unpaidOrderCount,
    statusBreakdown: statusSummary.map((item) => ({
      status: item.status,
      count: item._count._all,
    })),
  };
};

const getOrderById = async (
  orderId: string,
  userId: string,
  isAdmin: boolean,
) => {
  const order = await prisma.orders.findFirst({
    where: {
      id: orderId,
      isDeleted: false,
      ...(isAdmin ? {} : { userId }),
    },
include: {
  user: true,

  orderItems: {
    include: {
      product: true,
      optionValue: {
        include: {
          productOption: {
            include: {
              product: true,
            },
          },
        },
      },
    },
  },

  shippingAddress: {
    include: {
      zone: true,
    },
  },

  coupons: true,
  payments: true,
},
  });

  if (!order) {
    throw new AppError(httpStatus.NOT_FOUND, "Order not found");
  }

  return order;
};

const updateOrderStatus = async (
  orderId: string,
  status: orderStatus,
) => {
  await ensureOrder(orderId);

  return prisma.orders.update({
    where: { id: orderId },
    data: { status },
  });
};

const deleteOrder = async (orderId: string) => {
  await ensureOrder(orderId);

  return prisma.orders.update({
    where: { id: orderId },
    data: { isDeleted: true },
  });
};

export default {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderReport,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
