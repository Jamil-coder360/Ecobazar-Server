import type { Request, Response } from "express";
import httpStatus from "http-status";
import type { AddressType } from "@prisma/client";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import addressService from "./address.service.js";

const addressTypes: AddressType[] = ["home", "office", "other"];

const normalizePayload = (body: Request["body"]) => {
  const payload = { ...body };

  if (
    payload.addressType !== undefined &&
    !addressTypes.includes(payload.addressType as AddressType)
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "addressType must be home, office, or other",
    );
  }

  return payload;
};

const sendAddressResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, { statusCode, success: true, message, data });
};

const createAddress = catchAsync(async (req: Request, res: Response) => {
  const result = await addressService.createAddress(
    req.user.userId as string,
    normalizePayload(req.body),
  );
  sendAddressResponse(
    res,
    httpStatus.CREATED,
    "Address created successfully",
    result,
  );
});

const getMyAddresses = catchAsync(async (req: Request, res: Response) => {
  const result = await addressService.getMyAddresses(
    req.user.userId as string,
  );
  sendAddressResponse(
    res,
    httpStatus.OK,
    "Addresses fetched successfully",
    result,
  );
});

const getAddressById = catchAsync(async (req: Request, res: Response) => {
  const result = await addressService.getAddressById(
    req.user.userId as string,
    req.params.addressId as string,
  );
  sendAddressResponse(
    res,
    httpStatus.OK,
    "Address fetched successfully",
    result,
  );
});

const updateAddress = catchAsync(async (req: Request, res: Response) => {
  const result = await addressService.updateAddress(
    req.user.userId as string,
    req.params.addressId as string,
    normalizePayload(req.body),
  );
  sendAddressResponse(
    res,
    httpStatus.OK,
    "Address updated successfully",
    result,
  );
});

const deleteAddress = catchAsync(async (req: Request, res: Response) => {
  const result = await addressService.deleteAddress(
    req.user.userId as string,
    req.params.addressId as string,
  );
  sendAddressResponse(
    res,
    httpStatus.OK,
    "Address deleted successfully",
    result,
  );
});

export default {
  createAddress,
  getMyAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
};
