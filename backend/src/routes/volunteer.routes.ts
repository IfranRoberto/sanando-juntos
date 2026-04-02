import { Router } from 'express';
import * as volunteerController from '../controllers/volunteer.controller.js';
import { authenticate, requireVolunteer } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.use(requireVolunteer);

router.get('/dashboard', volunteerController.getDashboard);
router.patch('/status', volunteerController.setStatus);
router.get('/history', volunteerController.getHistory);

export default router;
