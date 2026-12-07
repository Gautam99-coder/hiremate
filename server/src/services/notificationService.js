import Notification from '../models/notification.js'

export const createNotification = async ({ recipient, type, title, message, link = '' }) => {
  try {
    if (!recipient) return
    await Notification.create({ recipient, type, title, message, link })
  } catch (error) {
    console.error('Notification could not be stored:', error.message)
  }
}
