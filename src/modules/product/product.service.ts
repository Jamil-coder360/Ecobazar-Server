import prisma from "../../config/prisma.js";
import httpStatus from "http-status";
// import AppError from "../../middleware/apperror.js";
import { generateSlug } from "./product.utils.js";
import AppError from "../../middleware/apperror.js";

type Product = {
  name: string;
  category?: string;
  slug?: string;
  flag?: string;
  price: number;
  originalPrice?: number;
  description?: string;
  stock: number;
  sale?: boolean;
  categoryId?: string;
  subCategoryId?: string;
  brandId?: string;
  isHighlighted?: boolean;
  images?: string[];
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

const approvedRatingInclude = {
  where: {
    isDeleted: false,
    status: "approved",
  },
  select: {
    rating: true,
  },
} as const;

type ProductWithRatings = {
  reviews: Array<{ rating: number }>;
};

const addRatingSummary = <T extends ProductWithRatings>(product: T) => {
  const { reviews, ...productData } = product;
  const reviewCount = reviews.length;
  const averageRating = reviewCount
    ? Math.round(
        (reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviewCount) *
          10,
      ) / 10
    : 0;

  return {
    ...productData,
    averageRating,
    reviewCount,
  };
};

// const createProduct = async (payload: Product) => {
//   const slug = payload.slug?.trim() || generateSlug(payload.name);

//   return prisma.products.create({
//     data: {
//       ...payload,
//       slug,
//     },
//   });
// };


const createProduct = async (payload: Product) => {
  const {
    category: categoryName,
    categoryId,
    brandId,
    subCategoryId,
    slug: payloadSlug,
    images,
    ...productData
  } = payload;

  const slug =
    payloadSlug?.trim() || generateSlug(productData.name);

  const [existingCategory, existingBrand, existingSubCategory] =
    await Promise.all([
      categoryId
        ? prisma.category.findUnique({
            where: { id: categoryId },
          })
        : categoryName
          ? prisma.category.findFirst({
              where: { name: categoryName.trim() },
            })
          : null,

      brandId
        ? prisma.brands.findUnique({
            where: { id: brandId },
          })
        : null,

      subCategoryId
        ? prisma.subCategory.findUnique({
            where: { id: subCategoryId },
          })
        : null,
    ]);

  if ((categoryId || categoryName) && !existingCategory) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      categoryId
        ? "Category not found"
        : `Category "${categoryName}" not found`,
    );
  }

  if (brandId && !existingBrand) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Brand not found"
    );
  }

  if (subCategoryId && !existingSubCategory) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Subcategory not found"
    );
  }

  return prisma.products.create({
    data: {
      ...productData,
      slug,

      ...(existingCategory && {
        category: {
          connect: { id: existingCategory.id },
        },
      }),

      ...(existingBrand && {
        brand: {
          connect: { id: existingBrand.id },
        },
      }),

      ...(existingSubCategory && {
        subCategory: {
          connect: { id: existingSubCategory.id },
        },
      }),

      ...(images && {
        images: {
          create: images.map((url) => ({ url })),
        },
      }),
    },
    include: {
      category: true,
      brand: true,
      subCategory: true,
      images: true,
    },
  });
};
const getAllProducts = async (categoryId?: string) => {
  const products = await prisma.products.findMany({
    where: {
      isDeleted: false,
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      images: true,
      category: true,
      reviews: approvedRatingInclude,
    },
  });

  return products.map(addRatingSummary);
};

const getProductById = async (id: string) => {
  const product = await prisma.products.findFirst({
    where: { id, isDeleted: false },
    include: {
      images: true,
       brand: true,
      reviews: approvedRatingInclude,
    },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  return addRatingSummary(product);
};


const updateProduct = async (
  productId: string,
  payload: ProductUpdate
) => {
  const {
    category: categoryName,
    categoryId,
    brandId,
    subCategoryId,
    slug,
    images,
    ...productData
  } = payload;

  const updateData: any = {
    ...productData,
  };

  // Update slug if name or slug is provided
  if (slug || productData.name) {
    updateData.slug =
      slug?.trim() || generateSlug(productData.name!);
  }

  // Update category
  if (categoryId || categoryName) {
    const existingCategory = categoryId
      ? await prisma.category.findUnique({
          where: { id: categoryId },
        })
      : await prisma.category.findFirst({
          where: { name: categoryName!.trim() },
        });

    if (!existingCategory) {
      throw new AppError(
        httpStatus.NOT_FOUND,
        categoryId
          ? "Category not found"
          : `Category "${categoryName}" not found`
      );
    }

    updateData.category = {
      connect: { id: existingCategory.id },
    };
  }

  // Update brand
  if (brandId) {
    const existingBrand = await prisma.brands.findUnique({
      where: { id: brandId },
    });

    if (!existingBrand) {
      throw new AppError(
        httpStatus.NOT_FOUND,
        "Brand not found"
      );
    }

    updateData.brand = {
      connect: { id: existingBrand.id },
    };
  }

  // Update subcategory
  if (subCategoryId) {
    const existingSubCategory =
      await prisma.subCategory.findUnique({
        where: { id: subCategoryId },
      });

    if (!existingSubCategory) {
      throw new AppError(
        httpStatus.NOT_FOUND,
        "Subcategory not found"
      );
    }

    updateData.subCategory = {
      connect: { id: existingSubCategory.id },
    };
  }

  // Update images
  if (images) {
    updateData.images = {
      deleteMany: {},
      create: images.map((url) => ({ url })),
    };
  }

  return prisma.products.update({
    where: {
      id: productId,
    },
    data: updateData,
    include: {
      category: true,
      subCategory: true,
      brand: true,
      images: true,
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
    include: {
      images: true,
      reviews: approvedRatingInclude,
    },
  });

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, "Product not found");
  }

  return addRatingSummary(product);
};

const getFeaturedProducts = async () => {
  const products = await prisma.products.findMany({
    where: { isHighlighted: true, isDeleted: false, status: true },
    orderBy: { createdAt: "desc" },
    include: { images: true, reviews: approvedRatingInclude },
  });

  return products.map(addRatingSummary);
};

const getBestSellingProducts = async () => {
  const products = await prisma.products.findMany({
    where: { isDeleted: false, status: true },
    orderBy: { sale: "desc" },
    include: { images: true, reviews: approvedRatingInclude },
  });

  return products.map(addRatingSummary);
};

const getNewArrivals = async () => {
  const products = await prisma.products.findMany({
    where: { isDeleted: false, status: true },
    orderBy: { createdAt: "desc" },
    include: { images: true, reviews: approvedRatingInclude },
  });

  return products.map(addRatingSummary);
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

  const products = await prisma.products.findMany({
    where: {
      id: { not: id },
      categoryId: product.categoryId,
      isDeleted: false,
      status: true,
    },
    orderBy: { createdAt: "desc" },
    include: { images: true, reviews: approvedRatingInclude },
  });

  return products.map(addRatingSummary);
};

const searchProducts = async (searchTerm: string) => {
  const products = await prisma.products.findMany({
    where: {
      isDeleted: false,
      status: true,
      OR: [
        { name: { contains: searchTerm, mode: "insensitive" } },
        { description: { contains: searchTerm, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    include: { images: true, reviews: approvedRatingInclude },
  });

  return products.map(addRatingSummary);
};

const getLowStockProducts = async (threshold: number) => {
  const products = await prisma.products.findMany({
    where: {
      isDeleted: false,
      status: true,
      stock: { lte: threshold },
    },
    orderBy: { stock: "asc" },
    include: { images: true, reviews: approvedRatingInclude },
  });

  return products.map(addRatingSummary);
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