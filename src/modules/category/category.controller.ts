import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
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
  const payload = { ...req.body };

  if (payload.sortOrder !== undefined && payload.sortOrder !== "") {
    const sortOrder = Number(payload.sortOrder);

    if (!Number.isInteger(sortOrder)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "sortOrder must be an integer",
      );
    }

    payload.sortOrder = sortOrder;
  }

  if (payload.status !== undefined && payload.status !== "") {
    if (payload.status === "true") {
      payload.status = true;
    } else if (payload.status === "false") {
      payload.status = false;
    } else if (
      payload.status !== true &&
      payload.status !== false
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "status must be a boolean",
      );
    }
  }

  const result = await categoryService.createCategory(payload);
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
  const payload = { ...req.body };

  if (payload.sortOrder !== undefined && payload.sortOrder !== "") {
    const sortOrder = Number(payload.sortOrder);

    if (!Number.isInteger(sortOrder)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "sortOrder must be an integer",
      );
    }

    payload.sortOrder = sortOrder;
  }

  if (payload.status !== undefined && payload.status !== "") {
    if (payload.status === "true") {
      payload.status = true;
    } else if (payload.status === "false") {
      payload.status = false;
    } else if (
      payload.status !== true &&
      payload.status !== false
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "status must be a boolean",
      );
    }
  }

  const result = await categoryService.updateCategory(
    req.params.categoryId as string,
    payload,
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