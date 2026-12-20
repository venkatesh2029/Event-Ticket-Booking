const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { bookTickets, addSeats } = require('../controllers/bookingController');

// Every event route requires login
router.use(authMiddleware);

router.get('/', getUpcomingEvents);
router.get('/search', searchEvents);

// Booking & seat routes on events
router.post('/:id/book', bookTickets);
router.post('/:id/add-seats', adminMiddleware, addSeats);

// Admin-only CRUD routes
router.post('/', adminMiddleware, createEvent);
router.put('/:id', adminMiddleware, updateEvent);
router.delete('/:id', adminMiddleware, deleteEvent);

module.exports = router;
