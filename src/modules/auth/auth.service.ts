import httpStatus from "http-status";
import AppError from "../../middleware/apperror.js";
import jwt, { SignOptions } from "jsonwebtoken";
import { isPasswordValid } from "./auth.utils.js";
import bcrypt from "bcryptjs";
import { generateOTP } from "../../utils/otpGenarator.js";
import moment from "moment";
import { fileURLToPath } from "url";
import { sendMail } from "../../utils/mailsender.js";
import fs from "fs";
import config from "../../config/index.js";
import prisma from "../../config/prisma.js";
import { randomUUID } from "crypto";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";


const login = async (payload: { email: string; password: string }) => {
  const user = await prisma.user.findFirst({
    where: {
      email: payload.email,
    },
    include: {
      verification: {
        select: {
          status: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "User not found with this email"
    );
  }

  // if (!user.verification?.status) {
  //   throw new AppError(
  //     httpStatus.UNAUTHORIZED,
  //     "Your account is not verified"
  //   );
  // }

  if (user.isDeleted) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Your account is deleted or blocked"
    );
  }

  if (user.status === "blocked") {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Your account is inactive"
    );
  }

  if (!user.password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Password is not set for this account"
    );
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "Invalid email or password"
    );
  }

  const jwtPayload = {
    id: user.id,
    email: user.email,
    password: user.password,
    role: user.role,
  };

  const options: any = {
    expiresIn: (config.jwt_access_expires_in || "3d") as SignOptions["expiresIn"],
  };

  const refreshTokenOptions: any = {
    expiresIn: (config.jwt_refresh_expires_in || "7d") as SignOptions["expiresIn"],
  };

  const accessToken = jwt.sign(
    jwtPayload,
    config.jwt_secret as string,
    options
  );

  const refreshToken = jwt.sign(
    jwtPayload,
    config.jwt_secret as string,
    refreshTokenOptions
  );

  return {
    accessToken,
    refreshToken,
  };
};

type FirebaseTokenInfo = {
  uid: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

const issueTokens = (user: {
  id: string;
  email: string;
  role?: string | null;
}) => {
  const jwtPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwt.sign(
    jwtPayload,
    config.jwt_secret as string,
    {
      expiresIn: (config.jwt_access_expires_in || "3d") as SignOptions["expiresIn"],
    },
  );
  const refreshToken = jwt.sign(
    jwtPayload,
    config.jwt_secret as string,
    {
      expiresIn: (config.jwt_refresh_expires_in || "7d") as SignOptions["expiresIn"],
    },
  );

  return { accessToken, refreshToken };
};

const verifyFirebaseCredential = async (credential: string) => {
  if (!config.firebase_project_id) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Firebase OAuth is not configured",
    );
  }

  if (getApps().length === 0) {
    initializeApp({ projectId: config.firebase_project_id });
  }

  let decodedToken;
  try {
    decodedToken = await getAuth().verifyIdToken(credential);
  } catch {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "Invalid Firebase credential",
    );
  }

  if (!decodedToken.email || !decodedToken.email_verified) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "Firebase account email is unavailable or not verified",
    );
  }

  return decodedToken as FirebaseTokenInfo;
};

const findOrCreateFirebaseUser = async (tokenInfo: FirebaseTokenInfo) => {
  const email = tokenInfo.email as string;
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    const password = await bcrypt.hash(
      randomUUID(),
      Number(config.salt_rounds),
    );
    user = await prisma.user.create({
      data: {
        email,
        name: tokenInfo.name || email.split("@")[0],
        profile: tokenInfo.picture,
        password,
      },
    });
  } else if (
    tokenInfo.picture &&
    (user.profile !== tokenInfo.picture ||
      (tokenInfo.name && user.name !== tokenInfo.name))
  ) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        profile: tokenInfo.picture,
        ...(tokenInfo.name && { name: tokenInfo.name }),
      },
    });
  }

  if (user.isDeleted || user.status === "blocked") {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Your account is deleted or blocked",
    );
  }

  await prisma.verification.upsert({
    where: { userId: user.id },
    update: { status: true },
    create: {
      userId: user.id,
      otp: 0,
      status: true,
    },
  });

  return user;
};

const firebaseLogin = async (credential: unknown) => {
  if (typeof credential !== "string" || !credential.trim()) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Firebase credential is required",
    );
  }

  const tokenInfo = await verifyFirebaseCredential(credential);
  const user = await findOrCreateFirebaseUser(tokenInfo);
  return issueTokens(user);
};


const changePassword = async (
  id: string,
  payload: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  },
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: id,
    },
  });

  if (!user) throw new AppError(httpStatus.BAD_REQUEST, "user not found");
  if (user.isDeleted)
    throw new AppError(httpStatus.BAD_REQUEST, "this user account is delated ");
  if (user.status === "blocked")
    throw new AppError(httpStatus.BAD_REQUEST, "this user account is inactive");
  if (isPasswordValid(payload.oldPassword, user.password as string) === false)
    throw new AppError(httpStatus.BAD_REQUEST, "old password is incorrect");
  if (payload.newPassword !== payload.confirmPassword)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "new and confirm password is not match ",
    );
  if (payload.oldPassword === payload.newPassword)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "old and new password can't be same ",
    );

  const passwordHashed = await bcrypt.hash(
    payload.newPassword,
    config.salt_rounds as number,
  );
  const updateUser = await prisma.user.update({
    where: {
      id: id,
    },
    data: {
      password: passwordHashed,
    },
  });
  return {
    user: updateUser?.name,
    email: updateUser?.email,
    id: updateUser?.id,
  };
};

const forgatePassword = async (payload: { email: string }) => {
  const user = await prisma.user.findFirst({
    where: {
      email: payload.email,
    },
  });
  if (!user) throw new AppError(httpStatus.BAD_REQUEST, "user not found");
  if (user.isDeleted)
    throw new AppError(httpStatus.BAD_REQUEST, "user is deleted or block  ");
  if (user.status === "blocked")
    throw new AppError(httpStatus.BAD_REQUEST, "this user is inactive");

  const jwtPayload = {
    id: user?.id,
    email: user?.email,
    role: user?.role,
  };
  const otpToken = jwt.sign(jwtPayload, config.jwt_secret as string, {
    expiresIn: "3m",
  });
  const otp = generateOTP();
  const expirationTime = moment().utc().add(3, "m");
  await prisma.verification.upsert({
    where: {
      userId: user.id,
    },
    update: {
      otp: Number(otp),
      expiredAt: expirationTime.toDate(),
      status: false,
    },
    create: {
      userId: user.id,
      otp: Number(otp),
      expiredAt: expirationTime.toDate(),
      status: false,
    },
  });

  const updatedUser = await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      needToPasswordChange: true,
    },
    include: {
      verification: true,
    },
  });

  const otpEmailPath = fileURLToPath(
    new URL("../../../public/view/forgetPass.html", import.meta.url),
  );

  await sendMail(
    user?.email,
    "Reset Your Password",
    fs
      .readFileSync(otpEmailPath, "utf8")
      .replace("{{user_name}}", user.name)
      .replace("{{otp_code}}", otp),
  );

  return {
    otpToken,
    user: {
      name: updatedUser.name,
      email: updatedUser.email,
      id: updatedUser.id,
    },
  };
};

const resetPassword = async (
  id: string,
  payload: {
    newPassword: string;
    confirmPassword: string;
  },
) => {
  if (!payload.newPassword || !payload.confirmPassword) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "New password and confirm password are required",
    );
  }

  if (payload.newPassword !== payload.confirmPassword) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "New password and confirm password do not match",
    );
  }

  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.isDeleted || user.status === "blocked") {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Your account is deleted or blocked",
    );
  }

  const password = await bcrypt.hash(
    payload.newPassword,
    Number(config.salt_rounds),
  );

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      password,
      needToPasswordChange: false,
    },
  });

  return {
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
  };
};

const authService = {
  login,
  changePassword,
  forgatePassword,
  resetPassword,
  firebaseLogin,
};

export default authService;
