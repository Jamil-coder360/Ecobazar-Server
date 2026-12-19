import httpStatus from "http-status";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type SubCategoryPayload = {
  name: string;
  description?: string;
  image?: string;
  categoryId: string;
  parentId?: string;
  sortOrder?: number;
  status?: boolean;
};

type SubCategoryUpdate = Partial<SubCategoryPayload>;

const ensureSubCategory = async (id: string) => {
  const subCategory = await prisma.subCategory.findFirst({
    where: { id, isDeleted: false },
  });

  if (!subCategory) {
    throw new AppError(httpStatus.NOT_FOUND, "Subcategory not found");
  }

  return subCategory;
};

const ensureCategory = async (categoryId: string) => {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, isDeleted: false },
  });

  if (!category) {
    throw new AppError(httpStatus.NOT_FOUND, "Category not found");
  }
};

const ensureParent = async (
  parentId: string | undefined,
  categoryId: string,
  currentId?: string,
) => {
  if (!parentId) return;

  if (parentId === currentId) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "A subcategory cannot be its own parent",
    );
  }

  const parent = await prisma.subCategory.findFirst({
    where: { id: parentId, categoryId, isDeleted: false },
  });

  if (!parent) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Parent subcategory not found in this category",
    );
  }
};

const createSubCategory = async (payload: SubCategoryPayload) => {
  await ensureCategory(payload.categoryId);
  await ensureParent(payload.parentId, payload.categoryId);

  return prisma.subCategory.create({ data: payload });
};

const getAllSubCategories = async () =>
  prisma.subCategory.findMany({
    where: { isDeleted: false, status: true },
    include: { category: true, children: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

const getSubCategoryById = async (id: string) => {
  const subCategory = await prisma.subCategory.findFirst({
    where: { id, isDeleted: false, status: true },
    include: { category: true, parent: true, children: true },
  });

  if (!subCategory) {
    throw new AppError(httpStatus.NOT_FOUND, "Subcategory not found");
  }

  return subCategory;
};

const getSubCategoriesByCategory = async (categoryId: string) => {
  await ensureCategory(categoryId);

  return prisma.subCategory.findMany({
    where: { categoryId, isDeleted: false, status: true },
    include: { children: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
};

const getSubCategoryProducts = async (subCategoryId: string) => {
  await ensureSubCategory(subCategoryId);

  return prisma.products.findMany({
    where: {
      subCategoryId,
      isDeleted: false,
      status: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

const updateSubCategory = async (
  id: string,
  payload: SubCategoryUpdate,
) => {
  const current = await ensureSubCategory(id);
  const categoryId = payload.categoryId ?? current.categoryId;

  if (payload.categoryId) {
    await ensureCategory(payload.categoryId);
  }

  await ensureParent(payload.parentId, categoryId, id);

  return prisma.subCategory.update({
    where: { id },
    data: payload,
  });
};

const deleteSubCategory = async (id: string) => {
  await ensureSubCategory(id);

  return prisma.subCategory.update({
    where: { id },
    data: { isDeleted: true },
  });
};

export default {
  createSubCategory,
  getAllSubCategories,
  getSubCategoryById,
  getSubCategoriesByCategory,
  getSubCategoryProducts,
  updateSubCategory,
  deleteSubCategory,
};
