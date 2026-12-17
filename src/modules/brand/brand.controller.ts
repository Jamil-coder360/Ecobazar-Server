import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import brandService from "./brand.service.js";

const sendBrandResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, {
    statusCode,
    success: true,
    message,
    data,
  });
};

const createBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await brandService.createBrand(req.body);
  sendBrandResponse(
    res,
    httpStatus.CREATED,
    "Brand created successfully",
    result,
  );
});

const getAllBrands = catchAsync(async (_req: Request, res: Response) => {
  const result = await brandService.getAllBrands();
  sendBrandResponse(
    res,
    httpStatus.OK,
    "Brands fetched successfully",
    result,
  );
});

const getBrandById = catchAsync(async (req: Request, res: Response) => {
  const result = await brandService.getBrandById(req.params.brandId as string);
  sendBrandResponse(
    res,
    httpStatus.OK,
    "Brand fetched successfully",
    result,
  );
});

const updateBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await brandService.updateBrand(
    req.params.brandId as string,
    req.body,
  );
  sendBrandResponse(
    res,
    httpStatus.OK,
    "Brand updated successfully",
    result,
  );
});

const deleteBrand = catchAsync(async (req: Request, res: Response) => {
  const result = await brandService.deleteBrand(req.params.brandId as string);
  sendBrandResponse(
    res,
    httpStatus.OK,
    "Brand deleted successfully",
    result,
  );
});

const getBrandProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await brandService.getBrandProducts(
    req.params.brandId as string,
  );
  sendBrandResponse(
    res,
    httpStatus.OK,
    "Brand products fetched successfully",
    result,
  );
});

export default {
  createBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  getBrandProducts,
};