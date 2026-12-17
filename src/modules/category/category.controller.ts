import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import categoryService from "./category.service.js";

const sendCategoryResponse = (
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

const createCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await categoryService.createCategory(req.body);
  sendCategoryResponse(
    res,
    httpStatus.CREATED,
    "Category created successfully",
    result,
  );
});

const getAllCategories = catchAsync(async (_req: Request, res: Response) => {
  const result = await categoryService.getAllCategories();
  sendCategoryResponse(
    res,
    httpStatus.OK,
    "Categories fetched successfully",
    result,
  );
});

const getCategoryById = catchAsync(async (req: Request, res: Response) => {
  const result = await categoryService.getCategoryById(
    req.params.categoryId as string,
  );
  sendCategoryResponse(
    res,
    httpStatus.OK,
    "Category fetched successfully",
    result,
  );
});

const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await categoryService.updateCategory(
    req.params.categoryId as string,
    req.body,
  );
  sendCategoryResponse(
    res,
    httpStatus.OK,
    "Category updated successfully",
    result,
  );
});

const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  const result = await categoryService.deleteCategory(
    req.params.categoryId as string,
  );
  sendCategoryResponse(
    res,
    httpStatus.OK,
    "Category deleted successfully",
    result,
  );
});

const getCategoryProducts = catchAsync(
  async (req: Request, res: Response) => {
    const result = await categoryService.getCategoryProducts(
      req.params.categoryId as string,
    );
    sendCategoryResponse(
      res,
      httpStatus.OK,
      "Category products fetched successfully",
      result,
    );
  },
);

const getCategoryBySlug = catchAsync(async (req: Request, res: Response) => {
  const result = await categoryService.getCategoryBySlug(
    req.params.slug as string,
  );
  sendCategoryResponse(
    res,
    httpStatus.OK,
    "Category fetched successfully",
    result,
  );
});

export default {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryProducts,
  getCategoryBySlug,
};