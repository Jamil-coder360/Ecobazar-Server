import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import subCategoryService from "./subcategory.service.js";

const normalizePayload = (body: Request["body"]) => {
  const payload = { ...body };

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
    if (payload.status === true || payload.status === "true") {
      payload.status = true;
    } else if (payload.status === false || payload.status === "false") {
      payload.status = false;
    } else {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "status must be a boolean",
      );
    }
  }

  return payload;
};

const sendSubCategoryResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, { statusCode, success: true, message, data });
};

const createSubCategory = catchAsync(
  async (req: Request, res: Response) => {
    const result = await subCategoryService.createSubCategory(
      normalizePayload(req.body),
    );
    sendSubCategoryResponse(
      res,
      httpStatus.CREATED,
      "Subcategory created successfully",
      result,
    );
  },
);

const getAllSubCategories = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await subCategoryService.getAllSubCategories();
    sendSubCategoryResponse(
      res,
      httpStatus.OK,
      "Subcategories fetched successfully",
      result,
    );
  },
);

const getSubCategoryById = catchAsync(
  async (req: Request, res: Response) => {
    const result = await subCategoryService.getSubCategoryById(
      req.params.subCategoryId as string,
    );
    sendSubCategoryResponse(
      res,
      httpStatus.OK,
      "Subcategory fetched successfully",
      result,
    );
  },
);

const getSubCategoriesByCategory = catchAsync(
  async (req: Request, res: Response) => {
    const result = await subCategoryService.getSubCategoriesByCategory(
      req.params.categoryId as string,
    );
    sendSubCategoryResponse(
      res,
      httpStatus.OK,
      "Subcategories fetched successfully",
      result,
    );
  },
);

const getSubCategoryProducts = catchAsync(
  async (req: Request, res: Response) => {
    const result = await subCategoryService.getSubCategoryProducts(
      req.params.subCategoryId as string,
    );
    sendSubCategoryResponse(
      res,
      httpStatus.OK,
      "Subcategory products fetched successfully",
      result,
    );
  },
);

const updateSubCategory = catchAsync(
  async (req: Request, res: Response) => {
    const result = await subCategoryService.updateSubCategory(
      req.params.subCategoryId as string,
      normalizePayload(req.body),
    );
    sendSubCategoryResponse(
      res,
      httpStatus.OK,
      "Subcategory updated successfully",
      result,
    );
  },
);

const deleteSubCategory = catchAsync(
  async (req: Request, res: Response) => {
    const result = await subCategoryService.deleteSubCategory(
      req.params.subCategoryId as string,
    );
    sendSubCategoryResponse(
      res,
      httpStatus.OK,
      "Subcategory deleted successfully",
      result,
    );
  },
);

export default {
  createSubCategory,
  getAllSubCategories,
  getSubCategoryById,
  getSubCategoriesByCategory,
  getSubCategoryProducts,
  updateSubCategory,
  deleteSubCategory,
};
