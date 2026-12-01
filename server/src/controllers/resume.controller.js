
import path from 'node:path'
import cloudinary from '../config/cloudinary.js'
import Resume from '../models/resume.js'
import { extractResumeText } from '../utils/resumeParser.js'

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a resume file'
      })
    }

    const extension = path.extname(req.file.originalname)
      .toLowerCase()
      .replace('.', '')

    if (!['pdf', 'docx'].includes(extension)) {
      return res.status(400).json({
        success: false,
        message: 'Only PDF and DOCX resumes are allowed'
      })
    }

    // Extract resume text before storing it
    const extractedText = await extractResumeText(
      req.file.buffer,
      extension
    )

    // Upload original resume to Cloudinary
    const publicId = `hiremate-${req.user._id}-${Date.now()}`

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'raw',
          type: 'authenticated',
          folder: 'hiremate/resumes',
          public_id: publicId,
          overwrite: false
        },
        (error, result) => {
          if (error) return reject(error)
          resolve(result)
        }
      )

      stream.end(req.file.buffer)
    })

    // Save resume information and extracted text in MongoDB
    const resume = await Resume.create({
      candidate: req.user._id,
      publicId: uploadResult.public_id,
      originalName: req.file.originalname,
      format: extension,
      bytes: uploadResult.bytes,
      extractedText
    })

    return res.status(201).json({
      success: true,
      message: 'Resume uploaded and parsed successfully',
      resume: {
        resumeId: resume._id,
        originalName: resume.originalName,
        format: resume.format,
        bytes: resume.bytes,
        uploadedAt: resume.createdAt
      }
    })
  } catch (error) {
    console.error('Resume upload error:', error)

    return res.status(500).json({
      success: false,
      message: error.message || 'Resume upload failed'
    })
  }
}
