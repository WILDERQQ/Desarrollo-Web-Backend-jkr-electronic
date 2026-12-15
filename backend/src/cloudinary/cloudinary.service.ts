import { Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import toStream = require('buffer-to-stream');

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream(
        { folder: 'jkr-electronic' },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error('Cloudinary no devolvió resultado'));
          resolve(result); // 👈 ahora TypeScript sabe que no es undefined
        },
      );
      toStream(file.buffer).pipe(upload);
    });
  }
}