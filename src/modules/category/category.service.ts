import httpStatus from "http-status";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";
import { generateSlug } from "./category.utils.js";

type CategoryPayload = {
  name: string;
  description?: string;
  image?: string;
  slug?: string;
  sortOrder?: number;
  status?: boolean;
};

type CategoryUpdate = Partial<CategoryPayload>;

const createCategory = async (payload: CategoryPayload) => {
  return prisma.category.create({
    data: {
      ...payload,
      slug: payload.slug?.trim() || generateSlug(payload.name),
    },
  });
};

const getAllCategories = async () => {
  return prisma.category.findMany({
    where: { isDeleted: false },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
};

const getCategoryById = async (id: string) => {
  const category = await prisma.category.findFirst({
    where: { id, isDeleted: false },
  });

  if (!category) {
    throw new AppError(httpStatus.NOT_FOUND, "Category not found");
  }

  return category;
};

const updateCategory = async (id: string, payload: CategoryUpdate) => {
  const slug =
    payload.slug?.trim() ||
    (payload.name ? generateSlug(payload.name) : undefined);

  return prisma.category.update({
    where: { id },
    data: {
      ...payload,
      ...(slug ? { slug } : {}),
    },
  });
};

const deleteCategory = async (id: string) => {
  return prisma.category.update({
    where: { id },
    data: { isDeleted: true },
  });
};

const getCategoryProducts = async (categoryId: string) => {
  await getCategoryById(categoryId);

  return prisma.products.findMany({
    where: { categoryId, isDeleted: false, status: true },
    orderBy: { createdAt: "desc" },
  });
};

const getCategoryBySlug = async (slug: string) => {
  const category = await prisma.category.findFirst({
    where: { slug, isDeleted: false },
  });

  if (!category) {
    throw new AppError(httpStatus.NOT_FOUND, "Category not found");
  }

  return category;
};

export default {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryProducts,
  getCategoryBySlug,
};