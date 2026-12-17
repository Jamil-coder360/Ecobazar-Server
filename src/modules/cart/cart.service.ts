import httpStatus from "http-status";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type CartItemPayload = {
  productId: string;
  optionValueId?: string;
  quantity: number;
};

const getOrCreateCart = async (userId: string) => {
  const existing = await prisma.cart.findUnique({ where: { userId } });

  if (existing) {
    return existing;
  }

  return prisma.cart.create({ data: { userId } });
};

const getMyCart = async (userId: string) => {
  const cart = await getOrCreateCart(userId);

  return prisma.cart.findUnique({
    where: { id: cart.id },
    include: {
      coupon: true,
      items: {
        include: { product: true, optionValue: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
};

const addItem = async (userId: string, payload: CartItemPayload) => {
  const cart = await getOrCreateCart(userId);
  const product = await prisma.products.findFirst({
    where: { id: payload.productId, isDeleted: false },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  let price = product.price;

  if (payload.optionValueId) {
    const optionValue = await prisma.productOptionValue.findFirst({
      where: { id: payload.optionValueId, isDeleted: false },
    });

    if (!optionValue) {
      throw new AppError(httpStatus.NOT_FOUND, "Product option not found");
    }

    price = optionValue.price;
  }

  const existing = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId: payload.productId,
      optionValueId: payload.optionValueId ?? null,
    },
  });

  if (existing) {
    return prisma.cartItem.update({
      where: { id: existing.id },
      data: {
        quantity: existing.quantity + payload.quantity,
        price,
      },
    });
  }

  return prisma.cartItem.create({
    data: {
      cartId: cart.id,
      productId: payload.productId,
      optionValueId: payload.optionValueId,
      quantity: payload.quantity,
      price,
    },
  });
};

const updateItemQuantity = async (
  userId: string,
  itemId: string,
  quantity: number,
) => {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
  });

  if (!item) {
    throw new AppError(httpStatus.NOT_FOUND, "Cart item not found");
  }

  return prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });
};

const removeItem = async (userId: string, itemId: string) => {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
  });

  if (!item) {
    throw new AppError(httpStatus.NOT_FOUND, "Cart item not found");
  }

  return prisma.cartItem.delete({ where: { id: itemId } });
};

const clearCart = async (userId: string) => {
  const cart = await getOrCreateCart(userId);
  return prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
};

const applyCoupon = async (userId: string, code: string) => {
  const cart = await getOrCreateCart(userId);
  const coupon = await prisma.coupons.findFirst({
    where: {
      code,
      isActive: true,
      isDeleted: false,
      startDate: { lte: new Date() },
      endDate: { gte: new Date() },
    },
  });

  if (!coupon) {
    throw new AppError(httpStatus.NOT_FOUND, "Coupon not found or expired");
  }

  return prisma.cart.update({
    where: { id: cart.id },
    data: { couponId: coupon.id },
    include: { coupon: true, items: true },
  });
};

const removeCoupon = async (userId: string) => {
  const cart = await getOrCreateCart(userId);

  return prisma.cart.update({
    where: { id: cart.id },
    data: { couponId: null },
    include: { coupon: true, items: true },
  });
};

export default {
  getMyCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
  applyCoupon,
  removeCoupon,
};