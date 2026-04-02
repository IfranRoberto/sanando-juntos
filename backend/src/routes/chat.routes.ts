import { Router } from 'express';
import * as chatController from '../controllers/chat.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { chatRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

router.post('/start', authenticate, chatController.startChat);
router.get('/queue-position', authenticate, chatController.getQueuePosition);
router.post('/message', authenticate, chatRateLimiter, chatController.sendMessage);
router.get('/sessions/:sessionId', authenticate, chatController.getSession);
router.get('/sessions/:sessionId/messages', authenticate, chatController.getMessages);
router.patch('/sessions/:sessionId/end', authenticate, chatController.endChat);
router.post('/sessions/:sessionId/rate', authenticate, chatController.rateChat);

export default router;
