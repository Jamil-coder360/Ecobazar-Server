import { Router } from "express";
import multer from "multer";
import { uploadController } from "./uploads.controllers.js";

const uploads= multer({storage:multer.memoryStorage()});
const multiUpload = [{name:"images", maxCount:5 }, {name:"videos", maxCount:2}, ]
const router = Router();

router.post("/single", uploads.single("file"),   uploadController.uploadSingle)
router.post("/multiple",uploads.fields(multiUpload),
// uploadController.uploadMultiple
)

const uploadsRoute = router;
export default uploadsRoute;
