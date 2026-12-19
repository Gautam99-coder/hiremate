import multer from 'multer'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Avatar must be a JPG, PNG, or WebP image')
      error.status = 400
      return callback(error)
    }
    callback(null, true)
  }
})

export default upload
