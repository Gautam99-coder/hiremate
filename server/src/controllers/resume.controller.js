
import path from 'node:path'
import mongoose from 'mongoose'
import cloudinary from '../config/cloudinary.js'
import Resume from '../models/resume.js'
import { extractResumeText } from '../utils/resumeParser.js'

export const uploadResume = async (req, res) => {
  let uploadedPublicId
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

    const signatureValid = extension === 'pdf'
      ? req.file.buffer.subarray(0, 5).toString() === '%PDF-'
      : req.file.buffer[0] === 0x50 && req.file.buffer[1] === 0x4b
    if (!signatureValid) {
      return res.status(400).json({ success: false, message: 'The file contents do not match the selected resume format' })
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ success: false, message: 'Resume storage is not configured' })
    }

    // Extract resume text before storing it
    let extractedText
    try {
      extractedText = await extractResumeText(req.file.buffer, extension)
    } catch {
      return res.status(400).json({ success: false, message: 'Resume document is malformed or contains no readable text' })
    }

    // Upload original resume to Cloudinary
    const publicId = `hiremate-${req.user._id}-${Date.now()}`
    uploadedPublicId = `hiremate/resumes/${publicId}`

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
    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId, { resource_type: 'raw', type: 'authenticated' })
      } catch (cleanupError) {
        console.error('Resume cleanup failed:', cleanupError.message)
      }
    }
    if (error.name === 'MongoServerError') {
      console.error('Resume database save failed:', error.message)
      return res.status(500).json({ success: false, message: 'Resume metadata could not be saved' })
    }
    console.error('Resume upload failed:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Resume upload or parsing failed. Check the document and try again.'
    })
  }
}

export const listMyResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ candidate: req.user._id }).select('originalName format bytes createdAt').sort({ createdAt: -1 }).limit(50).lean()
    res.json({ success: true, resumes: resumes.map(resume => ({ ...resume, resumeId: resume._id })) })
  } catch (error) { next(error) }
}

export const getMyResumeAccessUrl = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid resume ID' })
    const resume = await Resume.findOne({ _id: req.params.id, candidate: req.user._id }).select('publicId originalName format')
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' })
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ success: false, message: 'Resume storage is not configured' })
    }
    const expiresAt = Math.floor(Date.now() / 1000) + 300
    const url = cloudinary.utils.private_download_url(resume.publicId, resume.format, { resource_type: 'raw', type: 'authenticated', expires_at: expiresAt })
    res.json({ success: true, url, originalName: resume.originalName, expiresAt })
  } catch (error) { next(error) }
}
