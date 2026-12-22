import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

dotenv.config();

const aws={
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  bucket: process.env.AWS_S3_BUCKET_NAME
}

const cloudinary = {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET
}

export default {
  port: process.env.PORT || 5002,
  ip: process.env.IP || "0.0.0.0",
  node_env: process.env.NODE_ENV || "production",

  smtp_host: process.env.SMTP_HOST,
  nodemailer_port: Number(process.env.SMTP_PORT || 587),
  nodemailer_host_email: process.env.NODEMAILER_HOST_EMAIL,
  nodemailer_host_pass: process.env.NODEMAILER_HOST_PASS,

  salt_rounds: process.env.SALT_ROUNDS || 12,
  jwt_secret: process.env.JWT_SECRET,
  jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || "3d",
  jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  // google_client_id: process.env.GOOGLE_CLIENT_ID,
  // google_client_secret: process.env.GOOGLE_CLIENT_SECRET,
  // google_redirect_uri: process.env.GOOGLE_REDIRECT_URI,
  firebase_project_id: process.env.FIREBASE_PROJECT_ID,
  stripe_secret_key: process.env.STRIPE_SECRET_KEY,
  stripe_webhook_secret: process.env.STRIPE_WEBHOOK_SECRET,
  stripe_currency: process.env.STRIPE_CURRENCY || "usd",
  stripe_success_url: process.env.STRIPE_SUCCESS_URL,
  stripe_cancel_url: process.env.STRIPE_CANCEL_URL,
  client_origin: process.env.CLIENT_ORIGIN,

  aws ,
  cloudinary 

};