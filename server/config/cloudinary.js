import { v2 as cloudinary } from 'cloudinary'

function getCloudinaryConfig() {
  return {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
  }
}

export function isCloudinaryConfigured() {
  return Object.values(getCloudinaryConfig()).every((value) => value && !value.startsWith('your_'))
}

export function getCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured.')
  }

  cloudinary.config(getCloudinaryConfig())

  return cloudinary
}
