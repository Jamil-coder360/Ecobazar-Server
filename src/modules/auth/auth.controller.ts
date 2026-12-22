import httpStatus from "http-status";
// import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse.js";
import authService from "./auth.service.js";
import catchAsync from "../../utils/catchAsync.js";


const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "User logged in successfully",
    data: result,
  });
});

const changePassword = catchAsync(async (req, res)=>{
  const result = await authService.changePassword(req.user?.id, req.body);

  sendResponse(res,{
    success:true,
    statusCode:httpStatus.OK,
    message:"Password changed successfully",
    data: result,

  });
});
const forgatePassword = catchAsync(async (req, res)=>{
  const result = await authService.forgatePassword(req.body);

  sendResponse(res,{
    success:true,
    statusCode:httpStatus.OK,
    message:"OTP sent to your email successfully",
    data: result,

  });
});

const resetPassword = catchAsync(async (req, res) => {
  const result = await authService.resetPassword(
    req.user?.id,
    req.body,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Password reset successfully",
    data: result,
  });
});

const firebaseLogin = catchAsync(async (req, res) => {
  const credential =
    req.body.credential || req.body.idToken || req.body.token;
  const result = await authService.firebaseLogin(credential);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Firebase login successful",
    data: result,
  });
});

const authController = {
  login,
  changePassword,
  forgatePassword,
  resetPassword,
  firebaseLogin,
};

export default authController;
