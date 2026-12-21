
import { Request, Response } from "express";
import httpStatus from "http-status";
import { saleProductService } from "./saleProduct.service.js";
import sendResponse from "../../utils/sendResponse.js";
import catchAsync from "../../utils/catchAsync.js";

const getSaleProducts = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await saleProductService.getSaleProducts();

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Sale products fetched successfully",
      data: result,
    });
  }
);

const saveSaleProducts = catchAsync(
  async (req: Request, res: Response) => {
    const result = await saleProductService.saveSaleProducts(
      req.body
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Sale products updated successfully",
      data: result,
    });
  }
);

const updateSaleProduct = catchAsync(
  async (req: Request, res: Response) => {
    const result = await saleProductService.updateSaleProduct(
      req.params.productId as string,
      req.body,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Sale product updated successfully",
      data: result,
    });
  }
);

const cancelSaleProduct = catchAsync(
  async (req: Request, res: Response) => {
    const result = await saleProductService.cancelSaleProduct(
      req.params.productId as string,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Sale product cancelled successfully",
      data: result,
    });
  }
);

export const saleProductController = {
  getSaleProducts,
  saveSaleProducts,
  updateSaleProduct,
  cancelSaleProduct,
};
