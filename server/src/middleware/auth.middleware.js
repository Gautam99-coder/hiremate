
import jwt from 'jsonwebtoken'
import User from '../models/user.js'

export const protect = async (req, res, next) => {
  try {
    const cookieToken = req.cookies?.token

    const authHeader = req.headers.authorization

    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : null

    const token = cookieToken || bearerToken

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      })
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    const user = await User.findById(decoded.sub)

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is unavailable'
      })
    }

    req.user = user

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token'
    })
  }
}

// ROLE-BASED AUTHORIZATION
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission'
      })
    }

    next()
  }
}
