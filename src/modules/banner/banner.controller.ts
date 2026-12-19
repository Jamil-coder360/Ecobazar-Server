import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import genareteRandom from "../../utils/genarateRandom.js";
import { uploadToCloudinary } from "../../utils/uploadToCloudinary.js";
import bannerService from "./banner.service.js";

const BANNER_PLACEMENTS = [
  "home_hero",
  "home_top",
  "home_middle",
  "home_bottom",
  "shop_top",
  "category_top",
  "product_top",
  "product_sidebar",
  "flash_sale",
  "footer",
] as const;

const BANNER_TYPES = [
  "promotional",
  "discount",
  "seasonal",
  "product",
  "category",
  "informational",
] as const;

const parseNumber = (value: unknown, fieldName: string) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `${fieldName} must be an integer`,
    );
  }

  return parsed;
};

const parseDate = (value: unknown, fieldName: string) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsed = new Date(value as string);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `${fieldName} must be a valid date`,
    );
  }

  return parsed;
};

const parseBoolean = (value: unknown, fieldName: string) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;

  throw new AppError(
    httpStatus.BAD_REQUEST,
    `${fieldName} must be a boolean`,
  );
};

const parseEnum = <T extends string>(
  value: unknown,
  fieldName: string,
  allowedValues: readonly T[],
) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const normalized =
    typeof value === "string" ? value.toLowerCase() : value;
  if (
    typeof normalized !== "string" ||
    !allowedValues.includes(normalized as T)
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `${fieldName} is invalid`,
    );
  }

  return normalized as T;
};

const normalizePayload = async (req: Request, bannerId?: string) => {
  const body = { ...req.body };
  const files = req.files as
    | Record<string, Express.Multer.File[]>
    | undefined;
  const payload: Record<string, unknown> = {};

  const assign = (key: string, value: unknown) => {
    if (value !== undefined) payload[key] = value;
  };

  const index = parseNumber(body.index ?? body.sortOrder, "index");
  const status = parseBoolean(body.status, "status");
  const placement = parseEnum(
    body.placement,
    "placement",
    BANNER_PLACEMENTS,
  );
  const type = parseEnum(body.type, "type", BANNER_TYPES);
  const startAt = parseDate(
    body.startAt ?? body.startDate,
    "startAt",
  );
  const endAt = parseDate(body.endAt ?? body.endDate, "endAt");
  const removeDesktopImage = parseBoolean(
    body.removeDesktopImage,
    "removeDesktopImage",
  );
  const removeMobileImage = parseBoolean(
    body.removeMobileImage,
    "removeMobileImage",
  );

  assign("title", body.title);
  assign("subtitle", body.subtitle);
  assign("description", body.description);
  assign("badge", body.badgeText ?? body.badge);
  assign("buttonText", body.buttonText);
  assign("link", body.buttonLink ?? body.link);
  assign("productSlug", body.productSlug);
  assign("discountText", body.discountText);
  assign("placement", placement);
  assign("type", type);
  assign("index", index);
  assign("status", status);
  assign("startAt", startAt);
  assign("endAt", endAt);

  const desktopFile = files?.desktopImage?.[0];
  const mobileFile = files?.mobileImage?.[0];
  const folder = `banners/${bannerId ?? "new"}`;

  if (desktopFile) {
    const { url } = await uploadToCloudinary(
      desktopFile,
      `${folder}/${genareteRandom(6)}`,
    );
    payload.image = url;
  } else if (body.desktopImage !== undefined || body.image !== undefined) {
    const desktopImage = body.desktopImage ?? body.image;
    if (typeof desktopImage !== "string") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "desktopImage must be a URL",
      );
    }
    payload.image = desktopImage;
  }

  if (mobileFile) {
    const { url } = await uploadToCloudinary(
      mobileFile,
      `${folder}/${genareteRandom(6)}`,
    );
    payload.mobileImg = url;
  } else if (
    body.mobileImage !== undefined ||
    body.mobileImg !== undefined
  ) {
    const mobileImage = body.mobileImage ?? body.mobileImg;
    if (mobileImage !== null && typeof mobileImage !== "string") {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "mobileImage must be a URL",
      );
    }
    payload.mobileImg = mobileImage;
  }

  if (removeDesktopImage) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Desktop banner image cannot be removed",
    );
  }

  if (removeMobileImage) {
    payload.mobileImg = null;
  }

  return payload;
};

const sendBannerResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, { statusCode, success: true, message, data });
};

const createBanner = catchAsync(async (req: Request, res: Response) => {
  const payload = await normalizePayload(req);
  if (typeof payload.image !== "string" || !payload.image) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Desktop banner image is required",
    );
  }

  const result = await bannerService.createBanner({
    ...payload,
    image: payload.image,
  });
  sendBannerResponse(
    res,
    httpStatus.CREATED,
    "Banner created successfully",
    result,
  );
});

const getAllBanners = catchAsync(async (_req: Request, res: Response) => {
  const result = await bannerService.getAllBanners();
  sendBannerResponse(
    res,
    httpStatus.OK,
    "Banners fetched successfully",
    result,
  );
});

const getBannerById = catchAsync(async (req: Request, res: Response) => {
  const result = await bannerService.getBannerById(
    req.params.bannerId as string,
  );
  sendBannerResponse(
    res,
    httpStatus.OK,
    "Banner fetched successfully",
    result,
  );
});

const getBannersByPlacement = catchAsync(
  async (req: Request, res: Response) => {
    const placement = parseEnum(
      req.params.placement,
      "placement",
      BANNER_PLACEMENTS,
    );
    if (!placement) {
      throw new AppError(httpStatus.BAD_REQUEST, "placement is required");
    }

    const result = await bannerService.getBannersByPlacement(placement);
    sendBannerResponse(
      res,
      httpStatus.OK,
      "Banners fetched successfully",
      result,
    );
  },
);

const updateBanner = catchAsync(async (req: Request, res: Response) => {
  const bannerId = req.params.bannerId as string;
  const payload = await normalizePayload(req, bannerId);
  const result = await bannerService.updateBanner(
    bannerId,
    payload,
  );
  sendBannerResponse(
    res,
    httpStatus.OK,
    "Banner updated successfully",
    result,
  );
});

const updateBannerStatus = catchAsync(
  async (req: Request, res: Response) => {
    const status = parseBoolean(req.body.status, "status");
    if (status === undefined) {
      throw new AppError(httpStatus.BAD_REQUEST, "status is required");
    }

    const result = await bannerService.updateBannerStatus(
      req.params.bannerId as string,
      status,
    );
    sendBannerResponse(
      res,
      httpStatus.OK,
      "Banner status updated successfully",
      result,
    );
  },
);

const deleteBanner = catchAsync(async (req: Request, res: Response) => {
  const result = await bannerService.deleteBanner(
    req.params.bannerId as string,
  );
  sendBannerResponse(
    res,
    httpStatus.OK,
    "Banner deleted successfully",
    result,
  );
});

export default {
  createBanner,
  getAllBanners,
  getBannerById,
  getBannersByPlacement,
  updateBanner,
  updateBannerStatus,
  deleteBanner,
};
