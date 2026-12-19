import httpStatus from "http-status";
import type { ReportStatus } from "@prisma/client";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type ReportPayload = {
  subject: string;
  description: string;
};

const ensureReport = async (id: string) => {
  const report = await prisma.report.findUnique({ where: { id } });

  if (!report) {
    throw new AppError(httpStatus.NOT_FOUND, "Report not found");
  }

  return report;
};

const createReport = async (
  userId: string,
  payload: ReportPayload,
) =>
  prisma.report.create({
    data: {
      userId,
      subject: payload.subject.trim(),
      description: payload.description.trim(),
    },
  });

const getMyReports = async (userId: string) =>
  prisma.report.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

const getAllReports = async () =>
  prisma.report.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phoneNumber: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

const getReportById = async (
  id: string,
  userId: string,
  isAdmin: boolean,
) => {
  const report = await prisma.report.findFirst({
    where: {
      id,
      ...(isAdmin ? {} : { userId }),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phoneNumber: true,
        },
      },
    },
  });

  if (!report) {
    throw new AppError(httpStatus.NOT_FOUND, "Report not found");
  }

  return report;
};

const updateReportStatus = async (
  id: string,
  status: ReportStatus,
) => {
  await ensureReport(id);

  return prisma.report.update({
    where: { id },
    data: { status },
  });
};

export default {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
};
