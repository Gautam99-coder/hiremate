import { Router } from 'express'
import { protect } from '../middleware/auth.middleware.js'
import { deleteNotification, listNotifications, markAllNotificationsRead, markNotificationRead } from '../controllers/notification.controller.js'

const router = Router()
router.use(protect)
router.get('/', listNotifications)
router.patch('/read-all', markAllNotificationsRead)
router.patch('/:id/read', markNotificationRead)
router.delete('/:id', deleteNotification)
export default router
