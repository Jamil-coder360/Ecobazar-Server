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

// const createCategory = async (payload: CategoryPayload) => {
//   return prisma.category.create({
//     data: {
//       ...payload,
//       slug: payload.slug?.trim() || generateSlug(payload.name),
//     },
//   });
// };

const createCategory = async (payload: CategoryPayload) => {
  const slug =
    payload.slug?.trim() || generateSlug(payload.name);

  return prisma.category.create({
    data: {
      name: payload.name,
      description: payload.description,
      image: payload.image || null,
      slug,
      sortOrder: payload.sortOrder ?? 0,
      status: payload.status ?? true,
    },
  });
};

const getAllCategories = async () => {
  const totalCount = await prisma.category.count();

  const activeCount = await prisma.category.count({
    where: { isDeleted: false },
  });

  const categories = await prisma.category.findMany({
    where: { isDeleted: false },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "desc" },
    ],
  });

  console.log({
    totalCount,
    activeCount,
    fetchedCount: categories.length,
  });

  return categories;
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