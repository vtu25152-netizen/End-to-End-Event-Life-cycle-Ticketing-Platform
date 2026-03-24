import express from 'express';
import {
  getAdminDashboard,
  getEventReport,
  getOrganizerReport
} from '../controllers/reportController.js';
import { isAuthenticated, isAdmin, isOrganizer } from '../middleware/auth.js';

const router = express.Router();

router.get('/admin/dashboard', isAuthenticated, isAdmin, getAdminDashboard);
router.get('/event/:id', isAuthenticated, getEventReport);
router.get('/organizer/summary', isAuthenticated, isOrganizer, getOrganizerReport);

export default router;
