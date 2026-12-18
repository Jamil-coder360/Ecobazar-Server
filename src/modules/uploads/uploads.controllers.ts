import type {NextFunction, Request, Response} from "express"
import catchAsync from "../../utils/catchAsync.js";
import genareteRandom from '../../utils/genarateRandom.js';
import httpStatus from 'http-status';
import sendResponse from '../../utils/sendResponse.js';
import { uploadToCloudinary } from '../../utils/uploadToCloudinary.js';
import AppError from "../../middleware/apperror.js";
import { productService } from "../product/product.service.js";

const uploadSingle=catchAsync(async(req:Request, res:Response)=>{
    const file = req.file ;
    const filename = genareteRandom(6);

    if (!file) {
      throw new AppError(httpStatus.BAD_REQUEST, "File is required");
    }

    const { url } = await uploadToCloudinary(file, `images/${filename}`)
    req.body.profile = url
     
     sendResponse(res, {
       statusCode: httpStatus.OK,
       success: true,
       message: 'File uploaded successfully',
       data: req.body,
     });

})
 
const uploadMultiple = catchAsync(async (req: Request, res: Response) => {
const {videos, images} = req.files as {
  videos?: Express.Multer.File[];
  images?: Express.Multer.File[];
}
let videoUrls:string[] = []
let imageUrls:string[] = []

if(videos && videos?.length > 0){
 await Promise.all(
   videos?.map(async(video)=>{
    const fileName = genareteRandom(5)
    const { url } = await uploadToCloudinary(video, `videos/${fileName}`)
    videoUrls.push(url)
  })
 )
}


if(images && images?.length > 0){
 await Promise.all(
   images?.map(async(image)=>{
    const fileName = genareteRandom(5)
    const { url } = await uploadToCloudinary(image, `images/${fileName}`)
    imageUrls.push(url)
  })
 )
}


req.body.images = imageUrls;
req.body.videos = videoUrls;

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Files uploaded successfully',
    data: req.body,
  });
});

const uploadCategoryImage = catchAsync(
  async (req: Request, _res: Response, next: NextFunction) => {
    const files = req.files as
      | Record<string, Express.Multer.File[]>
      | undefined;
    const file =
      files?.image?.[0] ?? files?.file?.[0] ?? files?.images?.[0];

    if (file) {
      const filename = genareteRandom(6);
      const { url } = await uploadToCloudinary(
        file,
        `categories/${filename}`,
      );
      req.body.image = url;
    }

    next();
  },
);

const uploadProductImages = catchAsync(
  async (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[] | undefined;

    if (!files?.length) {
      throw new AppError(httpStatus.BAD_REQUEST, "Images are required");
    }

    const urls = await Promise.all(
      files.map(async (file) => {
        const filename = genareteRandom(6);
        const { url } = await uploadToCloudinary(
          file,
          `products/${req.params.productId}/${filename}`,
        );
        return url;
      }),
    );

    const result = await productService.createProductImages(
      req.params.productId as string,
      urls,
    );

    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: "Product images uploaded successfully",
      data: result,
    });
  },
);

 

export const uploadController = {
  uploadSingle,
  uploadMultiple,
  uploadCategoryImage,
  uploadProductImages,
};