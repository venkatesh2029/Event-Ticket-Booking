const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getMyBookings, cancelBooking } = require('../controllers/bookingController');

router.use(authMiddleware);

router.get('/me', getMyBookings);
router.post('/:id/cancel', cancelBooking);

module.exports = router;
