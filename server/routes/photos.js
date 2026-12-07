import express from 'express'
import multer from 'multer'
import { getCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js'
import { requireAuth } from '../middleware/auth.js'
import { Photo } from '../models/Photo.js'

const router = express.Router()
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp'])

function hasValidImageSignature(file) {
  const buffer = file.buffer
  if (file.mimetype === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (file.mimetype === 'image/png') {
    return buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
  }
  if (file.mimetype === 'image/gif') {
    return ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))
  }
  if (file.mimetype === 'image/webp') {
    return (
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    )
  }
  return false
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter(_req, file, callback) {
    if (!allowedImageTypes.has(file.mimetype)) {
      callback(new Error('Only JPEG, PNG, GIF, and WebP images are allowed.'))
      return
    }
    callback(null, true)
  },
})

function parsePhotoUpload(req, res, next) {
  upload.single('photo')(req, res, (error) => {
    if (!error) {
      return next()
    }
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
      return res.status(status).json({
        error:
          error.code === 'LIMIT_FILE_SIZE'
            ? 'Photo must be 8 MB or smaller.'
            : 'A single photo file is required.',
      })
    }
    return res.status(400).json({ error: error.message })
  })
}

function serializePhoto(photo) {
  return {
    id: photo._id.toString(),
    secureUrl: photo.secureUrl,
    originalName: photo.originalName,
    format: photo.format,
    bytes: photo.bytes,
    createdAt: photo.createdAt,
  }
}

router.use(requireAuth)

router.get('/', async (req, res) => {
  try {
    const photos = await Photo.find({ createdBy: req.userId }).sort({ createdAt: -1 }).lean()
    return res.json({ photos: photos.map(serializePhoto) })
  } catch (error) {
    console.error('List photos error:', error.message)
    return res.status(500).json({ error: 'Unable to load photos.' })
  }
})

router.post('/', parsePhotoUpload, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Choose a photo to upload.' })
  }
  if (!hasValidImageSignature(req.file)) {
    return res.status(400).json({ error: 'The selected file is not a valid supported image.' })
  }
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ error: 'Cloudinary is not configured on the server.' })
  }

  let uploadedAsset
  const cloudinary = getCloudinary()

  try {
    uploadedAsset = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `pulseworks/photos/${req.userId}`,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) {
            reject(error)
          } else if (!result) {
            reject(new Error('Cloudinary returned no uploaded asset.'))
          } else {
            resolve(result)
          }
        },
      )
      stream.end(req.file.buffer)
    })
  } catch (error) {
    console.error('Cloudinary photo upload error:', error.message)
    return res.status(502).json({ error: 'Cloudinary could not upload this photo.' })
  }

  try {
    const photo = await Photo.create({
      secureUrl: uploadedAsset.secure_url,
      publicId: uploadedAsset.public_id,
      originalName: req.file.originalname.slice(0, 255),
      format: uploadedAsset.format,
      bytes: uploadedAsset.bytes,
      createdBy: req.userId,
    })

    return res.status(201).json({ photo: serializePhoto(photo) })
  } catch (error) {
    try {
      await cloudinary.uploader.destroy(uploadedAsset.public_id, { resource_type: 'image' })
    } catch (cleanupError) {
      console.error('Cloudinary photo cleanup error:', cleanupError.message)
    }
    console.error('Save photo metadata error:', error.message)
    return res.status(500).json({ error: 'Unable to save photo details.' })
  }
})

export default router
