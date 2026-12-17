import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import { productService } from "./product.service.js";

const sendProductResponse = (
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

const createProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.createProduct(req.body);

  sendProductResponse(
    res,
    httpStatus.CREATED,
    "Product created successfully",
    result,
  );
});

const getAllProducts = catchAsync(async (_req: Request, res: Response) => {
  const result = await productService.getAllProducts();

  sendProductResponse(
    res,
    httpStatus.OK,
    "Products fetched successfully",
    result,
  );
});

const getProductById = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.getProductById(
    req.params.productId as string,
  );

  sendProductResponse(
    res,
    httpStatus.OK,
    "Product fetched successfully",
    result,
  );
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.updateProduct(
    req.params.productId as string,
    req.body,
  );

  sendProductResponse(
    res,
    httpStatus.OK,
    "Product updated successfully",
    result,
  );
});

const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.deleteProduct(
    req.params.productId as string,
  );

  sendProductResponse(
    res,
    httpStatus.OK,
    "Product deleted successfully",
    result,
  );
});

const updateProductStatus = catchAsync(
  async (req: Request, res: Response) => {
    const result = await productService.updateProductStatus(
      req.params.productId as string,
      req.body.status,
    );

    sendProductResponse(
      res,
      httpStatus.OK,
      "Product status updated successfully",
      result,
    );
  },
);

const updateProductStock = catchAsync(
  async (req: Request, res: Response) => {
    const result = await productService.updateProductStock(
      req.params.productId as string,
      Number(req.body.stock),
    );

    sendProductResponse(
      res,
      httpStatus.OK,
      "Product stock updated successfully",
      result,
    );
  },
);

const updateProductPrice = catchAsync(
  async (req: Request, res: Response) => {
    const result = await productService.updateProductPrice(
      req.params.productId as string,
      Number(req.body.price),
    );

    sendProductResponse(
      res,
      httpStatus.OK,
      "Product price updated successfully",
      result,
    );
  },
);

const getProductBySlug = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.getProductBySlug(
    req.params.slug as string,
  );

  sendProductResponse(
    res,
    httpStatus.OK,
    "Product fetched successfully",
    result,
  );
});

const getFeaturedProducts = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await productService.getFeaturedProducts();

    sendProductResponse(
      res,
      httpStatus.OK,
      "Featured products fetched successfully",
      result,
    );
  },
);

const getBestSellingProducts = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await productService.getBestSellingProducts();

    sendProductResponse(
      res,
      httpStatus.OK,
      "Best-selling products fetched successfully",
      result,
    );
  },
);

const getNewArrivals = catchAsync(async (_req: Request, res: Response) => {
  const result = await productService.getNewArrivals();

  sendProductResponse(
    res,
    httpStatus.OK,
    "New arrivals fetched successfully",
    result,
  );
});

const getRelatedProducts = catchAsync(
  async (req: Request, res: Response) => {
    const result = await productService.getRelatedProducts(
      req.params.productId as string,
    );

    sendProductResponse(
      res,
      httpStatus.OK,
      "Related products fetched successfully",
      result,
    );
  },
);

const searchProducts = catchAsync(async (req: Request, res: Response) => {
  const searchTerm = req.query.search ?? req.query.q;

  if (typeof searchTerm !== "string" || !searchTerm.trim()) {
    throw new AppError(httpStatus.BAD_REQUEST, "Search term is required");
  }

  const result = await productService.searchProducts(searchTerm.trim());

  sendProductResponse(
    res,
    httpStatus.OK,
    "Products fetched successfully",
    result,
  );
});

const getLowStockProducts = catchAsync(
  async (req: Request, res: Response) => {
    const threshold =
      req.query.threshold === undefined ? 10 : Number(req.query.threshold);

    if (!Number.isFinite(threshold) || threshold < 0) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Stock threshold must be a non-negative number",
      );
    }

    const result = await productService.getLowStockProducts(threshold);

    sendProductResponse(
      res,
      httpStatus.OK,
      "Low-stock products fetched successfully",
      result,
    );
  },
);

const createVariant = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.createVariant(
    req.params.productId as string,
    req.body,
  );

  sendProductResponse(
    res,
    httpStatus.CREATED,
    "Product variant created successfully",
    result,
  );
});

const getProductVariants = catchAsync(
  async (req: Request, res: Response) => {
    const result = await productService.getProductVariants(
      req.params.productId as string,
    );

    sendProductResponse(
      res,
      httpStatus.OK,
      "Product variants fetched successfully",
      result,
    );
  },
);

const getProductVariantById = catchAsync(
  async (req: Request, res: Response) => {
    const result = await productService.getProductVariantById(
      req.params.productId as string,
      req.params.variantId as string,
    );

    sendProductResponse(
      res,
      httpStatus.OK,
      "Product variant fetched successfully",
      result,
    );
  },
);

const updateVariant = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.updateVariant(
    req.params.productId as string,
    req.params.variantId as string,
    req.body,
  );

  sendProductResponse(
    res,
    httpStatus.OK,
    "Product variant updated successfully",
    result,
  );
});

const deleteVariant = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.deleteVariant(
    req.params.productId as string,
    req.params.variantId as string,
  );

  sendProductResponse(
    res,
    httpStatus.OK,
    "Product variant deleted successfully",
    result,
  );
});

const productController = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateProductStock,
  updateProductPrice,
  getProductBySlug,
  getFeaturedProducts,
  getBestSellingProducts,
  getNewArrivals,
  getRelatedProducts,
  searchProducts,
  getLowStockProducts,
  createVariant,
  getProductVariants,
  getProductVariantById,
  updateVariant,
  deleteVariant,
};

export default productController;