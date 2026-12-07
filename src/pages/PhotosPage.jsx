import { useEffect, useRef, useState } from 'react'
import { Image, ImagePlus, LoaderCircle, Upload } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, Label } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { fetchPhotos, uploadPhoto } from '../lib/api'

const MAX_FILE_SIZE = 8 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

function formatFileSize(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function PhotosPage() {
  const { token, user, logout } = useAuth()
  const fileInputRef = useRef(null)
  const [photos, setPhotos] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [isLoading, setIsLoading] = useState(!user?.isDemo)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [photoLoadError, setPhotoLoadError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (user?.isDemo) {
      return undefined
    }

    let active = true

    async function loadPhotos() {
      setIsLoading(true)
      setPhotoLoadError('')
      try {
        const data = await fetchPhotos(token)
        if (active) {
          setPhotos(data.photos)
        }
      } catch (error) {
        if (!active) return
        if (error.status === 401) {
          logout()
          return
        }
        setPhotoLoadError(error.message)
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadPhotos()
    return () => {
      active = false
    }
  }, [token, user?.isDemo, logout])

  function handleFileChange(event) {
    setErrorMessage('')
    setSuccessMessage('')
    const file = event.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setSelectedFile(null)
      setErrorMessage('Choose a JPEG, PNG, GIF, or WebP image.')
      event.target.value = ''
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null)
      setErrorMessage('Photos must be 8 MB or smaller.')
      event.target.value = ''
      return
    }
    setSelectedFile(file)
  }

  async function handleUpload(event) {
    event.preventDefault()
    if (!selectedFile) return

    setErrorMessage('')
    setSuccessMessage('')
    setIsUploading(true)
    try {
      const data = await uploadPhoto(token, selectedFile)
      setPhotos((currentPhotos) => [data.photo, ...currentPhotos])
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      setSuccessMessage('Photo uploaded successfully.')
    } catch (error) {
      if (error.status === 401) {
        logout()
        return
      }
      setErrorMessage(error.message)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-8 text-slate-900 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <p className="text-sm font-medium text-violet-700">Workspace media</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Photos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload photos to Cloudinary and browse the images linked to your workspace.
          </p>
        </div>

        {user?.isDemo ? (
          <Card>
            <CardContent className="py-8 text-center">
              <ImagePlus className="mx-auto text-violet-600" size={32} aria-hidden="true" />
              <h2 className="mt-3 font-semibold">Sign in to upload photos</h2>
              <p className="mt-1 text-sm text-slate-600">
                Photo uploads are available to registered accounts and are associated with your
                workspace.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader className="border-b border-slate-100">
                <h2 className="text-lg font-semibold tracking-tight">Upload a photo</h2>
                <p className="mt-1 text-sm text-slate-600">
                  JPEG, PNG, GIF, or WebP. Maximum file size: 8 MB.
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <form
                  className="flex flex-col gap-4 sm:flex-row sm:items-end"
                  onSubmit={handleUpload}
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <Label htmlFor="photo-file">Choose an image</Label>
                    <input
                      ref={fileInputRef}
                      id="photo-file"
                      name="photo"
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleFileChange}
                      className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-violet-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-violet-700 hover:file:bg-violet-100"
                    />
                    {selectedFile && (
                      <p className="text-xs text-slate-500">
                        {selectedFile.name} · {formatFileSize(selectedFile.size)}
                      </p>
                    )}
                  </div>
                  <Button type="submit" disabled={!selectedFile || isUploading}>
                    {isUploading ? (
                      <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload size={16} aria-hidden="true" />
                    )}
                    {isUploading ? 'Uploading...' : 'Upload photo'}
                  </Button>
                </form>

                {errorMessage && (
                  <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
                    {errorMessage}
                  </p>
                )}
                {successMessage && (
                  <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
                    {successMessage}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Image size={18} className="text-violet-600" aria-hidden="true" />
                  <h2 className="text-lg font-semibold tracking-tight">
                    Your photos ({photos.length})
                  </h2>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {isLoading ? (
                  <p className="py-8 text-center text-sm text-slate-500" role="status">
                    Loading photos...
                  </p>
                ) : photoLoadError ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Photos could not be loaded: {photoLoadError}
                  </p>
                ) : photos.length === 0 ? (
                  <div className="py-8 text-center">
                    <ImagePlus className="mx-auto text-slate-400" size={30} aria-hidden="true" />
                    <p className="mt-3 text-sm text-slate-600">No photos uploaded yet.</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Your uploaded photos will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {photos.map((photo) => (
                      <article
                        key={photo.id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                      >
                        <img
                          src={photo.secureUrl}
                          alt={photo.originalName}
                          loading="lazy"
                          className="aspect-[4/3] w-full bg-slate-100 object-cover"
                        />
                        <div className="flex items-center justify-between gap-3 p-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-800">
                              {photo.originalName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {formatFileSize(photo.bytes)}
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
