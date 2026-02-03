import express from 'express';
import { logActivity, getActivity } from '../controllers/activity.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /api/activity/log:
 *   post:
 *     summary: Log a user action
 *     tags: [Activity]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 example: "Logged In"
 *     responses:
 *       201:
 *         description: Activity logged
 */
router.post('/log', logActivity);

/**
 * @swagger
 * /api/activity/me:
 *   get:
 *     summary: Get my activity history
 *     tags: [Activity]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns activity history
 */
router.get('/me', getActivity);

export default router;