import httpStatus from "http-status";

import AppError from "../../middleware/apperror.js";
import { Prisma } from "@prisma/client";
import prisma from "../../config/prisma.js";
import config from "../../config/index.js";
import bcrypt from "bcryptjs";

const createUser = async (payload: Prisma.UserCreateInput) => {
  try {
    if (!payload.password) {
      throw new AppError(httpStatus.BAD_REQUEST, "Password is required");
    }

    const saltRounds = Number(config.salt_rounds);

    if (!Number.isInteger(saltRounds) || saltRounds < 1) {
      throw new Error("Invalid salt_rounds configuration");
    }

    const hashedPassword = await bcrypt.hash(
      payload.password,
      saltRounds
    );

    const user = await prisma.user.create({
      data: {
        ...payload,
        password: hashedPassword,
      },
    });

    // Never return password to the client
    const { password, ...userWithoutPassword } = user;

    return userWithoutPassword;

  } catch (error: unknown) {
    console.error("CREATE USER ERROR:", error);

    if (error instanceof AppError) {
      throw error;
    }

    // Duplicate email
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(
        httpStatus.CONFLICT,
        "Email already exists"
      );
    }

    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to create user"
    );
  }
};

const getUser = async () => {
  const data = null;
  //  [{
  //     id:1,
  // name:"Jon do"
  // }]

  if (!data) {
    throw new AppError(httpStatus.NOT_FOUND, "User Data Not found");
  }
  return data;
};

const getAllUsers = async () => {
  return await prisma.user.findMany();
};

const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
  });
  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }
  return user;
};

const updateUser = async (
  id: string,
  payload: Partial<Prisma.UserUpdateInput>,
) => {
  const updatedUser = await prisma.user.update({
    where: { id },
    data: payload,
  });
  return updatedUser;
};

const deleteUser = async (id: string) => {
  const deletedUser = await prisma.user.delete({
    where: { id },
  });
  return deletedUser;
};

const userService = {
  getUser,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};

export default userService;
