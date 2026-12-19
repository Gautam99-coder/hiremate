import mongoose from 'mongoose'
import Notification from '../models/notification.js'

export const listNotifications = async (req, res, next) => {
  try {
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20))
    const before = req.query.before && mongoose.isValidObjectId(req.query.before)
      ? await Notification.findOne({ _id: req.query.before, recipient: req.user._id }).select('createdAt')
      : null
    const filter = { recipient: req.user._id }
    if (before) filter.createdAt = { $lt: before.createdAt }
    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit).lean(),
      Notification.countDocuments({ recipient: req.user._id, readAt: null })
    ])
    res.json({ success: true, notifications, unreadCount, hasMore: notifications.length === limit })
  } catch (error) { next(error) }
}

export const markNotificationRead = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid notification ID' })
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }, { new: true }
    )
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' })
    res.json({ success: true, notification })
  } catch (error) { next(error) }
}

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    const result = await Notification.updateMany({ recipient: req.user._id, readAt: null }, { $set: { readAt: new Date() } })
    res.json({ success: true, modifiedCount: result.modifiedCount })
  } catch (error) { next(error) }
}

export const deleteNotification = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid notification ID' })
    const result = await Notification.deleteOne({ _id: req.params.id, recipient: req.user._id })
    if (!result.deletedCount) return res.status(404).json({ success: false, message: 'Notification not found' })
    res.json({ success: true })
  } catch (error) { next(error) }
}
