import httpStatus from "http-status";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

const addToWishlist = async (userId: string, productId: string) => {
  const product = await prisma.products.findFirst({
    where: { id: productId, isDeleted: false },
    select: { id: true },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  const existing = await prisma.wishlist.findFirst({
    where: { userId, productId },
  });

  if (existing) {
    return existing;
  }

  return prisma.wishlist.create({
    data: { userId, productId },
  });
};

const getMyWishlist = async (userId: string) => {
  return prisma.wishlist.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });
};

const removeFromWishlist = async (userId: string, productId: string) => {
  const item = await prisma.wishlist.findFirst({
    where: { userId, productId },
  });

  if (!item) {
    throw new AppError(httpStatus.NOT_FOUND, "Wishlist item not found");
  }

  return prisma.wishlist.delete({ where: { id: item.id } });
};

const clearWishlist = async (userId: string) => {
  return prisma.wishlist.deleteMany({ where: { userId } });
};

export default {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  clearWishlist,
};