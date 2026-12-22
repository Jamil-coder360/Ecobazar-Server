import httpStatus from 'http-status';
import jwt from 'jsonwebtoken';
import { type JwtPayload } from 'jsonwebtoken'; 
import type {  NextFunction, Request, Response } from 'express'; 
import catchAsync from '../utils/catchAsync.js';
import AppError from "./apperror.js";
import config from '../config/index.js';
import prisma from '../config/prisma.js';
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";


const auth = (...userRoles: string[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = req?.headers?.authorization?.split(' ')[1];

    if (!token) {
      throw new AppError(httpStatus.UNAUTHORIZED, 'you are not authorized!');
    }

    let decode: JwtPayload;
    try {
      decode = jwt.verify(
        token,
        config.jwt_secret as string,
      ) as JwtPayload;
    } catch {
      if (!config.firebase_project_id) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'unauthorized');
      }

      if (getApps().length === 0) {
        initializeApp({ projectId: config.firebase_project_id });
      }

      try {
        const firebaseUser = await getAuth().verifyIdToken(token);
        if (!firebaseUser.email) {
          throw new AppError(
            httpStatus.UNAUTHORIZED,
            "Firebase account email is unavailable",
          );
        }

        const user = await prisma.user.findUnique({
          where: { email: firebaseUser.email },
        });

        if (!user) {
          throw new AppError(httpStatus.NOT_FOUND, "user not found");
        }

        decode = {
          id: user.id,
          email: user.email,
          role: user.role,
          firebaseUid: firebaseUser.uid,
        };
      } catch (error) {
        if (error instanceof AppError) {
          throw error;
        }

        throw new AppError(httpStatus.UNAUTHORIZED, 'unauthorized');
      }
    }

    const { role, id, userId } = decode;
    const authenticatedUserId = userId ?? id;

    if (!authenticatedUserId || typeof authenticatedUserId !== "string") {
      throw new AppError(httpStatus.UNAUTHORIZED, "unauthorized");
    }

    const isUserExist = await prisma.user.findFirst({
      where: {
        id: authenticatedUserId,
        isDeleted: false,
      },
      include: {
         verification: true,
      },
    });
    if (!isUserExist) {
      throw new AppError(httpStatus.NOT_FOUND, 'user not found');
    }
    const authenticatedRole =
      typeof role === "string" ? role : isUserExist.role;

    if (userRoles && !userRoles.includes(authenticatedRole as string)) {
      throw new AppError(httpStatus.UNAUTHORIZED, 'You are not authorized');
    }

    if (isUserExist.status === 'blocked') {
      throw new AppError(httpStatus.UNAUTHORIZED, 'your account is inactive');
    }

    if (isUserExist.isDeleted) {
      throw new AppError(httpStatus.UNAUTHORIZED, 'your account is deleted');
    }

    if (!isUserExist.verification?.status) {
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        'your account is not verified',
      );
    }
    req.user = {
      ...decode,
      userId: authenticatedUserId,
      role: authenticatedRole,
    };
    next();
  });
};
export default auth;