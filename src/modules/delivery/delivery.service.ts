import httpStatus from "http-status";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type DeliveryZonePayload = {
  zoneName: string;
  zoneCode: string;
  deliveryFee: number;
  status?: boolean;
  country: string;
};

type DeliveryZoneUpdate = Partial<DeliveryZonePayload>;

const ensureZone = async (id: string) => {
  const zone = await prisma.deliveryZone.findFirst({
    where: { id, isDeleted: false },
  });

  if (!zone) {
    throw new AppError(httpStatus.NOT_FOUND, "Delivery zone not found");
  }

  return zone;
};

const createZone = async (payload: DeliveryZonePayload) =>
  prisma.deliveryZone.create({ data: payload });

const getAllZones = async () =>
  prisma.deliveryZone.findMany({
    where: { isDeleted: false, status: true },
    orderBy: { zoneName: "asc" },
  });

const getAllZonesAdmin = async () =>
  prisma.deliveryZone.findMany({
    where: { isDeleted: false },
    orderBy: { zoneName: "asc" },
  });

const getZoneById = async (id: string) => {
  const zone = await prisma.deliveryZone.findFirst({
    where: { id, isDeleted: false, status: true },
  });

  if (!zone) {
    throw new AppError(httpStatus.NOT_FOUND, "Delivery zone not found");
  }

  return zone;
};

const updateZone = async (id: string, payload: DeliveryZoneUpdate) => {
  await ensureZone(id);
  return prisma.deliveryZone.update({ where: { id }, data: payload });
};

const deleteZone = async (id: string) => {
  await ensureZone(id);
  return prisma.deliveryZone.update({
    where: { id },
    data: { isDeleted: true },
  });
};

export default {
  createZone,
  getAllZones,
  getAllZonesAdmin,
  getZoneById,
  updateZone,
  deleteZone,
};
