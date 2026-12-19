import httpStatus from "http-status";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type BannerPayload = {
  image: string;
  mobileImg: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  buttonText?: string;
  productSlug?: string;
  dir?: string;
  index?: number;
  status?: boolean;
};

type BannerUpdate = Partial<BannerPayload>;

const ensureBanner = async (id: string) => {
  const banner = await prisma.banner.findUnique({ where: { id } });

  if (!banner) {
    throw new AppError(httpStatus.NOT_FOUND, "Banner not found");
  }

  return banner;
};

const createBanner = async (payload: BannerPayload) =>
  prisma.banner.create({ data: payload });

const getAllBanners = async () =>
  prisma.banner.findMany({
    where: { status: true },
    orderBy: [{ index: "asc" }, { createdAt: "desc" }],
  });

const getBannerById = async (id: string) => {
  const banner = await prisma.banner.findFirst({
    where: { id, status: true },
  });

  if (!banner) {
    throw new AppError(httpStatus.NOT_FOUND, "Banner not found");
  }

  return banner;
};

const updateBanner = async (id: string, payload: BannerUpdate) => {
  await ensureBanner(id);
  return prisma.banner.update({ where: { id }, data: payload });
};

const deleteBanner = async (id: string) => {
  await ensureBanner(id);
  return prisma.banner.delete({ where: { id } });
};

export default {
  createBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
  deleteBanner,
};
