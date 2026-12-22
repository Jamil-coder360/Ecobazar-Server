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

const isObjectId = (value: string) => /^[a-fA-F0-9]{24}$/.test(value);

const ensureZone = async (zoneValue: string, country: string) => {
  const zone = await prisma.deliveryZone.findFirst({
    where: {
      isDeleted: false,
      status: true,
      ...(isObjectId(zoneValue)
        ? { id: zoneValue }
        : {
            OR: [
              {
                zoneName: {
                  equals: zoneValue,
                  mode: "insensitive",
                },
              },
              {
                zoneCode: {
                  equals: zoneValue,
                  mode: "insensitive",
                },
              },
            ],
          }),
    },
  });

  if (!zone) {
    return prisma.deliveryZone.create({
      data: {
        zoneName: zoneValue,
        zoneCode: zoneValue,
        deliveryFee: 0,
        country,
        status: true,
      },
    });
  }

  return zone;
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
  const zone = await ensureZone(payload.zoneId, payload.country);
  return prisma.address.create({
    data: { ...payload, zoneId: zone.id, userId },
  });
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
  const address = await ensureOwnedAddress(userId, addressId);

  if (payload.zoneId) {
    const zone = await ensureZone(
      payload.zoneId,
      payload.country ?? address.country,
    );
    payload.zoneId = zone.id;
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
