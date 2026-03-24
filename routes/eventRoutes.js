import express from 'express';
import {
  createEvent,
  getAllEvents,
  getEventById,
  getOrganizerEvents,
  updateEvent,
  deleteEvent
} from '../controllers/eventController.js';
import { isAuthenticated, isOrganizer } from '../middleware/auth.js';

const router = express.Router();

router.post('/', isAuthenticated, isOrganizer, createEvent);
router.get('/', getAllEvents);
router.get('/my-events', isAuthenticated, isOrganizer, getOrganizerEvents);
router.get('/:id', getEventById);
router.put('/:id', isAuthenticated, isOrganizer, updateEvent);
router.delete('/:id', isAuthenticated, isOrganizer, deleteEvent);

export default router;
