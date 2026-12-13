
import httpStatus from "http-status";
import AppError from "../middleware/apperror.js";
import cloudinary from "../constant/cloudinary.js";

interface IUploadFile {
  buffer: Buffer;
  mimetype: string;
}

export const uploadToCloudinary = async (
  file: IUploadFile,
  folder: string = "products"
): Promise<{ url: string; publicId: string }> => {
  try {
    const result = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error("Upload failed"));
          resolve(result);
        }
      );

      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);

    throw new AppError(
      httpStatus.BAD_REQUEST,
      "File upload failed!"
    );
  }
};
