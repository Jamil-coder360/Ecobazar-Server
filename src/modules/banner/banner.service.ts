import httpStatus from "http-status";
import type { BannerPlacement, BannerType } from "@prisma/client";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";
type BannerPayload = {
  image: string;
  mobileImg?: string | null;
  title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  badge?: string | null;
  buttonText?: string | null;
  link?: string | null;
  productSlug?: string | null;
  placement?: BannerPlacement ;
  type?: BannerType ;
  discountText?: string | null;
  index?: number;
  status?: boolean;
  startAt?: Date | null;
  endAt?: Date | null;
};

// type BannerUpdate = Partial<BannerPayload>;
type BannerUpdate = Partial<BannerPayload>;

const ensureBanner = async (id: string) => {
  const banner = await prisma.banner.findFirst({
    where: { id, isDeleted: false },
  });

  if (!banner) {
    throw new AppError(httpStatus.NOT_FOUND, "Banner not found");
  }

  return banner;
};

const createBanner = async (payload: BannerPayload) =>
  prisma.banner.create({ data: payload });

const getAllBanners = async () =>
  prisma.banner.findMany({
    where: { isDeleted: false },
    orderBy: [{ index: "asc" }, { createdAt: "desc" }],
  });

const getBannerById = async (id: string) => {
  const banner = await prisma.banner.findFirst({
    where: { id, isDeleted: false },
  });

  if (!banner) {
    throw new AppError(httpStatus.NOT_FOUND, "Banner not found");
  }

  return banner;
};

const getBannersByPlacement = async (placement: BannerPlacement) =>
  prisma.banner.findMany({
    where: {
      placement,
      status: true,
      isDeleted: false,
    },
    orderBy: [{ index: "asc" }, { createdAt: "desc" }],
  });

const updateBanner = async (id: string, payload: BannerUpdate) => {
  await ensureBanner(id);
  return prisma.banner.update({ where: { id }, data: payload });
};

const updateBannerStatus = async (id: string, status: boolean) => {
  await ensureBanner(id);
  return prisma.banner.update({
    where: { id },
    data: { status },
  });
};

const deleteBanner = async (id: string) => {
  await ensureBanner(id);
  return prisma.banner.update({
    where: { id },
    data: { isDeleted: true, status: false },
  });
};

export default {
  createBanner,
  getAllBanners,
  getBannerById,
  getBannersByPlacement,
  updateBanner,
  updateBannerStatus,
  deleteBanner,
};
