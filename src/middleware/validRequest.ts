import { ZodType } from "zod";
import catchAsync from "../utils/catchAsync.js";
import { NextFunction, Request, Response } from "express";

const validRequest = (schema: ZodType) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const persed = await schema.safeParseAsync({
      body: req.body,
      cookies: req.cookies,
    });

    req.body = persed.data;
    next();
  });
};
export default validRequest;
