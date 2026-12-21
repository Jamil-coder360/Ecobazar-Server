import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import { productService } from "./product.service.js";
import genareteRandom from "../../utils/genarateRandom.js";
import { uploadToCloudinary } from "../../utils/uploadToCloudinary.js";

const parseNumber = (value: unknown, fieldName: string) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new AppError(httpStatus.BAD_REQUEST, `${fieldName} must be a number`);
  }

  return parsed;
};

const parseBoolean = (value: unknown, fieldName: string) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (value === true || value === "true") {
    return true;
  }

  if (value === false || value === "false") {
    return false;
  }

  throw new AppError(httpStatus.BAD_REQUEST, `${fieldName} must be a boolean`);
};

const normalizeProductPayload = async (
  req: Request,
  productId?: string,
) => {
  const payload = { ...req.body };
  const files = req.files as Express.Multer.File[] | undefined;

  const price = parseNumber(payload.price, "price");
  const originalPrice = parseNumber(payload.originalPrice, "originalPrice");
  const stock = parseNumber(payload.stock, "stock");
  const sale = parseBoolean(payload.sale, "sale");
  const isHighlighted = parseBoolean(
    payload.isHighlighted,
    "isHighlighted",
  );

  if (price !== undefined) payload.price = price;
  if (originalPrice !== undefined) payload.originalPrice = originalPrice;
  if (stock !== undefined) payload.stock = stock;
  if (sale !== undefined) payload.sale = sale;
  if (isHighlighted !== undefined) payload.isHighlighted = isHighlighted;

  if (files?.length) {
    payload.images = await Promise.all(
      files.map(async (file) => {
        const filename = genareteRandom(6);
        const folder = productId
          ? `products/${productId}`
          : "products/new";
        const { url } = await uploadToCloudinary(
          file,
          `${folder}/${filename}`,
        );
        return url;
      }),
    );
  } else if (payload.images !== undefined) {
    const imageUrls =
      typeof payload.images === "string"
        ? [payload.images]
        : (payload.images as unknown[]);

    if (
      !Array.isArray(imageUrls) ||
      imageUrls.some((image) => typeof image !== "string")
    ) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "images must be an array of URLs",
      );
    }

    payload.images = imageUrls;
  }

  return payload;
};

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
  const payload = await normalizeProductPayload(req);
  const result = await productService.createProduct(payload);

  sendProductResponse(
    res,
    httpStatus.CREATED,
    "Product created successfully",
    result,
  );
});


const getAllProducts = catchAsync(async (req: Request, res: Response) => {
  const categoryId =
    typeof req.query.category === "string"
      ? req.query.category
      : undefined;

  const result = await productService.getAllProducts(categoryId);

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
  const productId = req.params.productId as string;
  const payload = await normalizeProductPayload(req, productId);
  const result = await productService.updateProduct(
    productId,
    payload,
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