import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import express from 'express'
import request from 'supertest'
import {
  authorization,
  configureAuthenticatedUsers,
  createQuery,
  IDS,
} from './test-helpers.js'

const Photo = {
  create: jest.fn(),
  find: jest.fn(),
}
const User = { findById: jest.fn() }
const uploadStream = jest.fn()
const destroy = jest.fn()
const cloudinary = { uploader: { upload_stream: uploadStream, destroy } }
const getCloudinary = jest.fn(() => cloudinary)
const isCloudinaryConfigured = jest.fn()

jest.unstable_mockModule('../models/Photo.js', () => ({ Photo }))
jest.unstable_mockModule('../models/User.js', () => ({ User }))
jest.unstable_mockModule('../config/cloudinary.js', () => ({
  getCloudinary,
  isCloudinaryConfigured,
}))

const { default: photoRoutes } = await import('../routes/photos.js')
const app = express()
app.use(express.json())
app.use('/api/photos', photoRoutes)

const png = Buffer.from('89504e470d0a1a0a', 'hex')
const uploadedAsset = {
  secure_url: 'https://images.example.com/photo.png',
  public_id: 'photo-1',
  format: 'png',
  bytes: png.length,
}

describe('photo routes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    configureAuthenticatedUsers(User)
    Photo.find.mockReturnValue(createQuery([]))
    Photo.create.mockResolvedValue({
      _id: IDS.notification,
      secureUrl: uploadedAsset.secure_url,
      originalName: 'avatar.png',
      format: 'png',
      bytes: png.length,
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    })
    isCloudinaryConfigured.mockReturnValue(true)
    uploadStream.mockImplementation((_options, callback) => ({
      end: jest.fn(() => callback(null, uploadedAsset)),
    }))
    destroy.mockResolvedValue({})
  })

  test('lists only the authenticated user’s photos', async () => {
    Photo.find.mockReturnValue(createQuery([{
      _id: IDS.notification,
      secureUrl: uploadedAsset.secure_url,
      originalName: 'avatar.png',
      format: 'png',
      bytes: png.length,
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    }]))

    const response = await request(app)
      .get('/api/photos')
      .set(authorization())

    expect(response.status).toBe(200)
    expect(response.body.photos).toHaveLength(1)
    expect(response.body.photos[0].secureUrl).toBe(uploadedAsset.secure_url)
    expect(Photo.find).toHaveBeenCalledWith({ createdBy: IDS.employee })
  })

  test('rejects uploads without a photo', async () => {
    const response = await request(app)
      .post('/api/photos')
      .set(authorization())

    expect(response.status).toBe(400)
    expect(Photo.create).not.toHaveBeenCalled()
  })

  test('rejects unsupported upload MIME types', async () => {
    const response = await request(app)
      .post('/api/photos')
      .set(authorization())
      .attach('photo', Buffer.from('plain text'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })

    expect(response.status).toBe(400)
    expect(response.body.error).toMatch(/Only JPEG, PNG, GIF, and WebP/)
    expect(Photo.create).not.toHaveBeenCalled()
  })

  test('rejects an image whose file signature does not match its MIME type', async () => {
    const response = await request(app)
      .post('/api/photos')
      .set(authorization())
      .attach('photo', Buffer.from('not a png'), {
        filename: 'fake.png',
        contentType: 'image/png',
      })

    expect(response.status).toBe(400)
    expect(response.body.error).toMatch(/not a valid supported image/)
    expect(uploadStream).not.toHaveBeenCalled()
  })

  test('reports missing Cloudinary configuration', async () => {
    isCloudinaryConfigured.mockReturnValue(false)

    const response = await request(app)
      .post('/api/photos')
      .set(authorization())
      .attach('photo', png, { filename: 'avatar.png', contentType: 'image/png' })

    expect(response.status).toBe(503)
    expect(response.body.error).toMatch(/Cloudinary is not configured/)
    expect(uploadStream).not.toHaveBeenCalled()
  })

  test('uploads a validated image and saves its metadata', async () => {
    const response = await request(app)
      .post('/api/photos')
      .set(authorization())
      .attach('photo', png, { filename: 'avatar.png', contentType: 'image/png' })

    expect(response.status).toBe(201)
    expect(response.body.photo).toMatchObject({
      secureUrl: uploadedAsset.secure_url,
      originalName: 'avatar.png',
      format: 'png',
      bytes: png.length,
    })
    expect(uploadStream).toHaveBeenCalledWith(
      { folder: `pulseworks/photos/${IDS.employee}`, resource_type: 'image' },
      expect.any(Function),
    )
    expect(Photo.create).toHaveBeenCalledWith(expect.objectContaining({
      secureUrl: uploadedAsset.secure_url,
      publicId: uploadedAsset.public_id,
      createdBy: IDS.employee,
    }))
  })

  test('returns a gateway error when Cloudinary fails', async () => {
    uploadStream.mockImplementation((_options, callback) => ({
      end: jest.fn(() => callback(new Error('upload failed'))),
    }))
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    const response = await request(app)
      .post('/api/photos')
      .set(authorization())
      .attach('photo', png, { filename: 'avatar.png', contentType: 'image/png' })

    expect(response.status).toBe(502)
    expect(Photo.create).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })
})
