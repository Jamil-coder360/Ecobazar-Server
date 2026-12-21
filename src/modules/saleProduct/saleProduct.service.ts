import prisma from "../../config/prisma.js";
import httpStatus from "http-status";
import AppError from "../../middleware/apperror.js";
import {
  SaveSaleProductsPayload,
  UpdateSaleProductPayload,
} from "./saleProduct.inteface.js";

const getSaleProducts = async () => {
  return prisma.saleProduct.findMany({
    where: {
      status: true,
      product: {
        status: true,
        isDeleted: false,
      },
    },
    orderBy: {
      index: "asc",
    },
    include: {
      product: {
        include: {
          images: true,
        },
      },
    },
  });
};

const saveSaleProducts = async (
  payload: SaveSaleProductsPayload,
) => {
  const { productIds } = payload;

  // Check duplicate IDs
  if (new Set(productIds).size !== productIds.length) {
    throw new Error("Duplicate product IDs are not allowed");
  }

  // Check selected products exist and are active
  const products = await prisma.products.findMany({
    where: {
      id: {
        in: productIds,
      },
      status: true,
      isDeleted: false,
    },
    select: {
      id: true,
    },
  });

  if (products.length !== productIds.length) {
    throw new Error("Some selected products are unavailable");
  }

  // Save selection and order
  await prisma.$transaction(async (tx) => {
    for (const [index, productId] of productIds.entries()) {
      await tx.saleProduct.upsert({
        where: {
          productId,
        },
        update: {
          index,
          status: true,
        },
        create: {
          productId,
          index,
          status: true,
        },
      });
    }

    // Remove products that Admin has unselected
    if (productIds.length > 0) {
      await tx.saleProduct.deleteMany({
        where: {
          productId: {
            notIn: productIds,
          },
        },
      });
    } else {
      await tx.saleProduct.deleteMany({});
    }
  });

  return getSaleProducts();
};

const ensureSaleProduct = async (productId: string) => {
  const saleProduct = await prisma.saleProduct.findUnique({
    where: { productId },
  });

  if (!saleProduct) {
    throw new AppError(httpStatus.NOT_FOUND, "Sale product not found");
  }

  return saleProduct;
};

const updateSaleProduct = async (
  productId: string,
  payload: UpdateSaleProductPayload,
) => {
  await ensureSaleProduct(productId);

  return prisma.saleProduct.update({
    where: { productId },
    data: payload,
  });
};

const cancelSaleProduct = async (productId: string) => {
  await ensureSaleProduct(productId);

  return prisma.saleProduct.delete({
    where: { productId },
  });
};

export const saleProductService = {
  getSaleProducts,
  saveSaleProducts,
  updateSaleProduct,
  cancelSaleProduct,
};