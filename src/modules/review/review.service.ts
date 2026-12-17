import httpStatus from "http-status";
import type { ReviewStatus } from "@prisma/client";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type ReviewPayload = {
  userId?: string;
  productId?: string;
  orderId: string;
  rating: number;
  comment?: string;
};

type ReviewUpdate = {
  rating?: number;
  comment?: string;
};

const createReview = async (payload: ReviewPayload) => {
  return prisma.reviews.create({ data: payload });
};

const getAllReviews = async () => {
  return prisma.reviews.findMany({
    where: { isDeleted: false },
    include: { user: true, product: true },
    orderBy: { createdAt: "desc" },
  });
};

const getReviewById = async (id: string) => {
  const review = await prisma.reviews.findFirst({
    where: { id, isDeleted: false },
    include: { user: true, product: true },
  });

  if (!review) {
    throw new AppError(httpStatus.NOT_FOUND, "Review not found");
  }

  return review;
};

const updateReview = async (id: string, payload: ReviewUpdate) => {
  return prisma.reviews.update({
    where: { id },
    data: payload,
  });
};

const deleteReview = async (id: string) => {
  return prisma.reviews.update({
    where: { id },
    data: { isDeleted: true },
  });
};

const getProductReviews = async (productId: string) => {
  return prisma.reviews.findMany({
    where: { productId, isDeleted: false, status: "approved" },
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });
};

const replyToReview = async (id: string, reply: string) => {
  return prisma.reviews.update({
    where: { id },
    data: { reply },
  });
};

const updateReviewStatus = async (id: string, status: ReviewStatus) => {
  return prisma.reviews.update({
    where: { id },
    data: { status },
  });
};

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
