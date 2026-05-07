import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

// Configure cloudinary with credentials from .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage engine for audio files
const audioStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "spotify-clone/audio",
    resource_type: "video", // Cloudinary uses "video" type for audio files
    allowed_formats: ["mp3", "wav", "ogg", "flac", "aac", "m4a"],
    use_filename: true,
    unique_filename: true
  }
});

// Storage engine for cover images
const coverStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "spotify-clone/covers",
    resource_type: "image",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 640, height: 640, crop: "fill", quality: "auto" }],
    use_filename: true,
    unique_filename: true
  }
});

// Multer upload middlewares
export const uploadAudio = multer({
  storage: audioStorage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB max
}).single("audio");

export const uploadCover = multer({
  storage: coverStorage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB max
}).single("cover");

// Combined: upload both audio + cover in a single request
export const uploadSongFiles = multer({
  storage: multer.memoryStorage(), // We'll upload manually for combined
  limits: { fileSize: 50 * 1024 * 1024 }
}).fields([
  { name: "audio", maxCount: 1 },
  { name: "cover", maxCount: 1 }
]);

// Helper to upload a buffer directly to Cloudinary
export async function uploadBufferToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });
}

export { cloudinary };
