import type { Request, Response } from "express";
import { otpServices } from "./otp.service.js";
import httpStatus from "http-status";
import catchAsync from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../middleware/apperror.js";
// import catchAsync from 'utils/catchAsync.js';
// import sendResponse from 'utils/sendResponse.js';

const resendOtp = catchAsync(async (req: Request, res: Response) => {
  const result = await otpServices.resendOtp({
    email: req.body.email,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "OTP sent successfully",
    data: result,
  });
});

const verifyOtp = catchAsync(async (req: Request, res: Response) => {
  const authorizationToken =
    req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : req.headers.authorization;
  const headerToken =
    typeof req.headers.token === "string" ? req.headers.token : undefined;
  const xOtpToken =
    typeof req.headers["x-otp-token"] === "string"
      ? req.headers["x-otp-token"]
      : undefined;
  const bodyToken =
    typeof req.body.token === "string"
      ? req.body.token
      : typeof req.body.otpToken === "string"
        ? req.body.otpToken
        : typeof req.body.verificationToken === "string"
          ? req.body.verificationToken
          : undefined;
  const queryToken =
    typeof req.query.token === "string" ? req.query.token : undefined;
  const token =
    headerToken ||
    xOtpToken ||
    authorizationToken ||
    bodyToken ||
    queryToken;

  const otp = Number(req.body.otp);

  if (!Number.isInteger(otp)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "OTP must be a 6-digit number",
    );
  }

  const result = await otpServices.verifyOtp(token as string, otp);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "OTP verified successfully",
    data: result,
  });
});

export const otpControllers = {
  resendOtp,
  verifyOtp,
};
