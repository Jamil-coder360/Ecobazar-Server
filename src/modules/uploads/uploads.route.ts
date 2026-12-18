import { Router } from "express";
import multer from "multer";
import { uploadController } from "./uploads.controllers.js";

const uploads= multer({storage:multer.memoryStorage()});
const multiUpload = [{name:"images", maxCount:5 }, {name:"videos", maxCount:2}, ]
const router = Router();

export const categoryImageUpload = uploads.fields([
  { name: "image", maxCount: 1 },
  { name: "file", maxCount: 1 },
  { name: "images", maxCount: 1 },
]);

router.post("/single", uploads.single("file"),   uploadController.uploadSingle)
router.post("/multiple", uploads.fields(multiUpload), uploadController.uploadMultiple)
router.post(
  "/products/:productId/images",
  uploads.array("images", 5),
  uploadController.uploadProductImages,
)

const uploadsRoute = router;
export default uploadsRoute;
