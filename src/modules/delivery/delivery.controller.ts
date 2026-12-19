import type { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import deliveryService from "./delivery.service.js";

const normalizePayload = (body: Request["body"]) => {
  const payload = { ...body };

  if (payload.deliveryFee !== undefined && payload.deliveryFee !== "") {
    const deliveryFee = Number(payload.deliveryFee);

    if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "deliveryFee must be a non-negative number",
      );
    }

    payload.deliveryFee = deliveryFee;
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

const sendDeliveryResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, { statusCode, success: true, message, data });
};

const createZone = catchAsync(async (req: Request, res: Response) => {
  const result = await deliveryService.createZone(normalizePayload(req.body));
  sendDeliveryResponse(
    res,
    httpStatus.CREATED,
    "Delivery zone created successfully",
    result,
  );
});

const getAllZones = catchAsync(async (_req: Request, res: Response) => {
  const result = await deliveryService.getAllZones();
  sendDeliveryResponse(
    res,
    httpStatus.OK,
    "Delivery zones fetched successfully",
    result,
  );
});

const getAllZonesAdmin = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await deliveryService.getAllZonesAdmin();
    sendDeliveryResponse(
      res,
      httpStatus.OK,
      "Delivery zones fetched successfully",
      result,
    );
  },
);

const getZoneById = catchAsync(async (req: Request, res: Response) => {
  const result = await deliveryService.getZoneById(
    req.params.zoneId as string,
  );
  sendDeliveryResponse(
    res,
    httpStatus.OK,
    "Delivery zone fetched successfully",
    result,
  );
});

const updateZone = catchAsync(async (req: Request, res: Response) => {
  const result = await deliveryService.updateZone(
    req.params.zoneId as string,
    normalizePayload(req.body),
  );
  sendDeliveryResponse(
    res,
    httpStatus.OK,
    "Delivery zone updated successfully",
    result,
  );
});

const deleteZone = catchAsync(async (req: Request, res: Response) => {
  const result = await deliveryService.deleteZone(
    req.params.zoneId as string,
  );
  sendDeliveryResponse(
    res,
    httpStatus.OK,
    "Delivery zone deleted successfully",
    result,
  );
});

export default {
  createZone,
  getAllZones,
  getAllZonesAdmin,
  getZoneById,
  updateZone,
  deleteZone,
};
