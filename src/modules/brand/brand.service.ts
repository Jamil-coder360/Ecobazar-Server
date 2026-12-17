import httpStatus from "http-status";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type BrandPayload = {
  name: string;
  description?: string;
  image?: string;
  sortOrder?: number;
  status?: boolean;
};

type BrandUpdate = Partial<BrandPayload>;

const createBrand = async (payload: BrandPayload) => {
  return prisma.brands.create({ data: payload });
};

const getAllBrands = async () => {
  return prisma.brands.findMany({
    where: { isDeleted: false },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
};

const getBrandById = async (id: string) => {
  const brand = await prisma.brands.findFirst({
    where: { id, isDeleted: false },
  });

  if (!brand) {
    throw new AppError(httpStatus.NOT_FOUND, "Brand not found");
  }

  return brand;
};

const updateBrand = async (id: string, payload: BrandUpdate) => {
  return prisma.brands.update({ where: { id }, data: payload });
};

const deleteBrand = async (id: string) => {
  return prisma.brands.update({
    where: { id },
    data: { isDeleted: true },
  });
};

const getBrandProducts = async (brandId: string) => {
  await getBrandById(brandId);

  return prisma.products.findMany({
    where: { brandId, isDeleted: false, status: true },
    orderBy: { createdAt: "desc" },
  });
};

export default {
  createBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  getBrandProducts,
};