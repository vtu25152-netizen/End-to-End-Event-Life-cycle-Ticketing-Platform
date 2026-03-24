import express from 'express';
import {
  bookTicket,
  getUserTickets,
  getTicketById,
  validateTicket,
  cancelTicket
} from '../controllers/ticketController.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

router.post('/book', isAuthenticated, bookTicket);
router.get('/my-tickets', isAuthenticated, getUserTickets);
router.get('/:id', isAuthenticated, getTicketById);
router.post('/validate', isAuthenticated, validateTicket);
router.put('/:id/cancel', isAuthenticated, cancelTicket);

export default router;
