import type { Request, Response } from "express";
import httpStatus from "http-status";
import type { ReportStatus } from "@prisma/client";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
import reportService from "./report.service.js";

const reportStatuses: ReportStatus[] = [
  "pending",
  "in_review",
  "resolved",
  "rejected",
];

const sendReportResponse = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
) => {
  sendResponse(res, { statusCode, success: true, message, data });
};

const createReport = catchAsync(async (req: Request, res: Response) => {
  const subject =
    typeof req.body.subject === "string" ? req.body.subject.trim() : "";
  const description =
    typeof req.body.description === "string"
      ? req.body.description.trim()
      : "";

  if (!subject || !description) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "subject and description are required",
    );
  }

  const result = await reportService.createReport(
    req.user.userId as string,
    { subject, description },
  );

  sendReportResponse(
    res,
    httpStatus.CREATED,
    "Report submitted successfully",
    result,
  );
});

const getMyReports = catchAsync(async (req: Request, res: Response) => {
  const result = await reportService.getMyReports(
    req.user.userId as string,
  );
  sendReportResponse(
    res,
    httpStatus.OK,
    "Reports fetched successfully",
    result,
  );
});

const getAllReports = catchAsync(async (_req: Request, res: Response) => {
  const result = await reportService.getAllReports();
  sendReportResponse(
    res,
    httpStatus.OK,
    "Reports fetched successfully",
    result,
  );
});

const getReportById = catchAsync(async (req: Request, res: Response) => {
  const role = req.user.role as string;
  const isAdmin = ["admin", "super_admin", "sub_admin"].includes(role);

  const result = await reportService.getReportById(
    req.params.reportId as string,
    req.user.userId as string,
    isAdmin,
  );
  sendReportResponse(
    res,
    httpStatus.OK,
    "Report fetched successfully",
    result,
  );
});

const updateReportStatus = catchAsync(
  async (req: Request, res: Response) => {
    const status = req.body.status as ReportStatus;

    if (!reportStatuses.includes(status)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Invalid report status",
      );
    }

    const result = await reportService.updateReportStatus(
      req.params.reportId as string,
      status,
    );
    sendReportResponse(
      res,
      httpStatus.OK,
      "Report status updated successfully",
      result,
    );
  },
);

export default {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
};
