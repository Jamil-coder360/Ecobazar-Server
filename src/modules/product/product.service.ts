



import prisma from "../../config/prisma.js";
import httpStatus from "http-status";
import AppError from "../../middleware/apperror.js";
import { generateSlug } from "./product.utils.js";

type Product = {
  name: string;
  slug?: string;
  flag?: string;
  price: number;
  description?: string;
  stock: number;
  sale?: number;
  categoryId?: string;
  subCategoryId?: string;
  brandId?: string;
  isHighlighted?: boolean;
};

type ProductUpdate = Partial<Omit<Product, "name">> & {
  name?: string;
};

type VariantPayload = {
  customOptionId?: string;
  optionValues?: Array<{
    customOptionValueId?: string;
    price: number;
    quantity: number;
  }>;
};

const createProduct = async (payload: Product) => {
  const slug = payload.slug?.trim() || generateSlug(payload.name);

  return prisma.products.create({
    data: {
      ...payload,
      slug,
    },
  });
};
 
const getAllProducts = async () => {
  return prisma.products.findMany({
    where: { isDeleted: false },
    orderBy: { createdAt: "desc" },
  });
};

const getProductById = async (id: string) => {
  const product = await prisma.products.findFirst({
    where: { id, isDeleted: false },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  return product;
};

const updateProduct = async (id: string, payload: ProductUpdate) => {
  const slug =
    payload.slug?.trim() ||
    (payload.name ? generateSlug(payload.name) : undefined);

  return prisma.products.update({
    where: { id },
    data: {
      ...payload,
      ...(slug ? { slug } : {}),
    },
  });
};

const deleteProduct = async (id: string) => {
  return prisma.products.update({
    where: { id },
    data: { isDeleted: true },
  });
};

const updateProductStatus = async (id: string, status: boolean) => {
  return prisma.products.update({
    where: { id },
    data: { status },
  });
};

const updateProductStock = async (id: string, stock: number) => {
  return prisma.products.update({
    where: { id },
    data: { stock },
  });
};

const updateProductPrice = async (id: string, price: number) => {
  return prisma.products.update({
    where: { id },
    data: { price },
  });
};

const getProductBySlug = async (slug: string) => {
  const product = await prisma.products.findFirst({
    where: { slug, isDeleted: false },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  return product;
};

const getFeaturedProducts = async () => {
  return prisma.products.findMany({
    where: { isHighlighted: true, isDeleted: false, status: true },
    orderBy: { createdAt: "desc" },
  });
};

const getBestSellingProducts = async () => {
  return prisma.products.findMany({
    where: { isDeleted: false, status: true },
    orderBy: { sale: "desc" },
  });
};

const getNewArrivals = async () => {
  return prisma.products.findMany({
    where: { isDeleted: false, status: true },
    orderBy: { createdAt: "desc" },
  });
};

const getRelatedProducts = async (id: string) => {
  const product = await prisma.products.findFirst({
    where: { id, isDeleted: false },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  if (!product.categoryId) {
    return [];
  }

  return prisma.products.findMany({
    where: {
      id: { not: id },
      categoryId: product.categoryId,
      isDeleted: false,
      status: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

const searchProducts = async (searchTerm: string) => {
  return prisma.products.findMany({
    where: {
      isDeleted: false,
      status: true,
      OR: [
        { name: { contains: searchTerm, mode: "insensitive" } },
        { description: { contains: searchTerm, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
};

const getLowStockProducts = async (threshold: number) => {
  return prisma.products.findMany({
    where: {
      isDeleted: false,
      status: true,
      stock: { lte: threshold },
    },
    orderBy: { stock: "asc" },
  });
};

const createProductImages = async (productId: string, urls: string[]) => {
  const product = await prisma.products.findFirst({
    where: { id: productId, isDeleted: false },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  return Promise.all(
    urls.map((url) =>
      prisma.images.create({
        data: { productId, url },
      }),
    ),
  );
};

const createVariant = async (productId: string, payload: VariantPayload) => {
  const product = await prisma.products.findFirst({
    where: { id: productId, isDeleted: false },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  return prisma.productOption.create({
    data: {
      productId,
      customOptionId: payload.customOptionId,
      optionValues: payload.optionValues?.length
        ? {
            create: payload.optionValues.map((value) => ({
              customOptionValueId: value.customOptionValueId,
              price: value.price,
              quantity: value.quantity,
            })),
          }
        : undefined,
    },
    include: { optionValues: true },
  });
};

const getProductVariants = async (productId: string) => {
  return prisma.productOption.findMany({
    where: { productId, isDeleted: false },
    include: { optionValues: { where: { isDeleted: false } } },
    orderBy: { createdAt: "desc" },
  });
};

const getProductVariantById = async (
  productId: string,
  variantId: string,
) => {
  const variant = await prisma.productOption.findFirst({
    where: { id: variantId, productId, isDeleted: false },
    include: { optionValues: { where: { isDeleted: false } } },
  });

  if (!variant) {
    throw new AppError(httpStatus.NOT_FOUND, "Product variant not found");
  }

  return variant;
};

const updateVariant = async (
  productId: string,
  variantId: string,
  payload: VariantPayload,
) => {
  await getProductVariantById(productId, variantId);

  return prisma.$transaction(async (tx) => {
    if (payload.optionValues) {
      await tx.productOptionValue.updateMany({
        where: { productOptionId: variantId, isDeleted: false },
        data: { isDeleted: true },
      });
    }

    return tx.productOption.update({
      where: { id: variantId },
      data: {
        customOptionId: payload.customOptionId,
        optionValues: payload.optionValues
          ? {
              create: payload.optionValues.map((value) => ({
                customOptionValueId: value.customOptionValueId,
                price: value.price,
                quantity: value.quantity,
              })),
            }
          : undefined,
      },
      include: { optionValues: { where: { isDeleted: false } } },
    });
  });
};

const deleteVariant = async (productId: string, variantId: string) => {
  await getProductVariantById(productId, variantId);

  return prisma.productOption.update({
    where: { id: variantId },
    data: { isDeleted: true },
  });
};

export const productService = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateProductStock,
  updateProductPrice,
  getProductBySlug,
  getFeaturedProducts,
  getBestSellingProducts,
  getNewArrivals,
  getRelatedProducts,
  searchProducts,
  getLowStockProducts,
  createProductImages,
  createVariant,
  getProductVariants,
  getProductVariantById,
  updateVariant,
  deleteVariant,
};