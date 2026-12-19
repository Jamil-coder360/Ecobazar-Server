import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import bannerService from "./banner.service.js";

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

const normalizePayload = (body: Request["body"]) => {
  const payload = { ...body };
  const index = parseNumber(payload.index, "index");
  const status = parseBoolean(payload.status, "status");

  if (index !== undefined) payload.index = index;
  if (status !== undefined) payload.status = status;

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
  const result = await bannerService.createBanner(normalizePayload(req.body));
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

const updateBanner = catchAsync(async (req: Request, res: Response) => {
  const result = await bannerService.updateBanner(
    req.params.bannerId as string,
    normalizePayload(req.body),
  );
  sendBannerResponse(
    res,
    httpStatus.OK,
    "Banner updated successfully",
    result,
  );
});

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
  updateBanner,
  deleteBanner,
};
