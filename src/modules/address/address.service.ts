import httpStatus from "http-status";
import type { AddressType } from "@prisma/client";
import prisma from "../../config/prisma.js";
import AppError from "../../middleware/apperror.js";

type AddressPayload = {
  zoneId: string;
  street: string;
  phoneNumber: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  addressType?: AddressType;
};

type AddressUpdate = Partial<AddressPayload>;

const ensureZone = async (zoneId: string) => {
  const zone = await prisma.deliveryZone.findFirst({
    where: { id: zoneId, isDeleted: false, status: true },
  });

  if (!zone) {
    throw new AppError(httpStatus.NOT_FOUND, "Delivery zone not found");
  }
};

const ensureOwnedAddress = async (userId: string, addressId: string) => {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) {
    throw new AppError(httpStatus.NOT_FOUND, "Address not found");
  }

  return address;
};

const createAddress = async (userId: string, payload: AddressPayload) => {
  await ensureZone(payload.zoneId);
  return prisma.address.create({ data: { ...payload, userId } });
};

const getMyAddresses = async (userId: string) =>
  prisma.address.findMany({
    where: { userId },
    include: { zone: true },
    orderBy: { createdAt: "desc" },
  });

const getAddressById = async (userId: string, addressId: string) =>
  ensureOwnedAddress(userId, addressId);

const updateAddress = async (
  userId: string,
  addressId: string,
  payload: AddressUpdate,
) => {
  await ensureOwnedAddress(userId, addressId);

  if (payload.zoneId) {
    await ensureZone(payload.zoneId);
  }

  return prisma.address.update({
    where: { id: addressId },
    data: payload,
  });
};

const deleteAddress = async (userId: string, addressId: string) => {
  await ensureOwnedAddress(userId, addressId);
  return prisma.address.delete({ where: { id: addressId } });
};

export default {
  createAddress,
  getMyAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
};
