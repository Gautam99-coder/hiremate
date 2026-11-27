
import cloudinary from '../config/cloudinary.js'

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a resume file'
      })
    }

    const extension = req.file.originalname.split('.').pop().toLowerCase()

    const publicId = `hiremate-${req.user._id}-${Date.now()}.${extension}`

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'raw',
          type: 'authenticated',
          folder: 'hiremate/resumes',
          public_id: publicId,
          overwrite: false
        },
        (error, uploadResult) => {
          if (error) return reject(error)
          resolve(uploadResult)
        }
      )

      stream.end(req.file.buffer)
    })

    return res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully',
      resume: {
        publicId: result.public_id,
        format: result.format,
        originalName: req.file.originalname,
        bytes: result.bytes
      }
    })
  } catch (error) {
    console.error('Resume upload error:', error)

    return res.status(500).json({
      success: false,
      message: 'Resume upload failed'
    })
  }
}
