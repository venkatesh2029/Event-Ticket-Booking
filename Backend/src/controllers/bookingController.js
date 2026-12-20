const { getDb, withTransaction } = require('../config/db');

// POST /api/events/:id/book (Logged-in user)
async function bookTickets(req, res) {
  const eventId = req.params.id;
  const userId = req.user.id;
  const { tickets } = req.body || {};

  // Business rule: Ticket count must be a whole number >= 1
  if (!Number.isInteger(tickets) || tickets < 1) {
    return res.status(400).json({ error: 'Tickets must be a whole number of at least 1.' });
  }

  try {
    const outcome = await withTransaction(async (db) => {
      const event = await db.get('SELECT * FROM events WHERE id = ?', [eventId]);
      if (!event) {
        return { status: 404, error: 'Event not found.' };
      }

      // Business rule: No past events
      if (new Date(event.event_date) <= new Date()) {
        return { status: 400, error: 'Cannot book tickets for a past or started event.' };
      }

      // Business rule: Must not exceed available seats (atomic check)
      const updateResult = await db.run(
        'UPDATE events SET seats_available = seats_available - ? WHERE id = ? AND seats_available >= ?',
        [tickets, eventId, tickets]
      );

      if (updateResult.changes === 0) {
        return {
          status: 400,
          error: `Only ${event.seats_available} seats available.`,
        };
      }

      const totalPrice = Number((event.ticket_price * tickets).toFixed(2));

      const result = await db.run(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price, status)
         VALUES (?, ?, ?, ?, 'confirmed')`,
        [userId, eventId, tickets, totalPrice]
      );

      const booking = await db.get(
        `SELECT b.*, e.event_code, e.name AS event_name, e.venue, e.category, e.event_date
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b.id = ?`,
        [result.lastID]
      );

      return { status: 201, data: booking };
    });

    if (outcome.error) {
      return res.status(outcome.status).json({ error: outcome.error });
    }
    return res.status(outcome.status).json(outcome.data);
  } catch (err) {
    return res.status(500).json({ error: 'Server error while booking tickets.' });
  }
}

// POST /api/events/:id/add-seats (Admin only)
async function addSeats(req, res) {
  try {
    const eventId = req.params.id;
    const { seats } = req.body || {};

    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({ error: 'Seats to add must be a whole number of at least 1.' });
    }

    const db = await getDb();
    const event = await db.get('SELECT * FROM events WHERE id = ?', [eventId]);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    await db.run(
      'UPDATE events SET seats_available = seats_available + ? WHERE id = ?',
      [seats, eventId]
    );

    const updatedEvent = await db.get('SELECT * FROM events WHERE id = ?', [eventId]);
    return res.status(200).json(updatedEvent);
  } catch (err) {
    return res.status(500).json({ error: 'Server error while adding seats.' });
  }
}

// GET /api/bookings/me (Logged-in user)
async function getMyBookings(req, res) {
  try {
    const userId = req.user.id;
    const db = await getDb();

    const bookings = await db.all(
      `SELECT
         b.id,
         b.user_id,
         b.event_id,
         b.tickets,
         b.total_price,
         b.booked_at,
         b.status,
         e.event_code,
         e.name AS event_name,
         e.venue,
         e.category,
         e.event_date
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.user_id = ?
       ORDER BY datetime(b.booked_at) DESC, b.id DESC`,
      [userId]
    );

    return res.status(200).json(bookings);
  } catch (err) {
    return res.status(500).json({ error: 'Server error while fetching bookings.' });
  }
}

// POST /api/bookings/:id/cancel (Booking owner only)
async function cancelBooking(req, res) {
  const bookingId = req.params.id;
  const userId = req.user.id;

  try {
    const outcome = await withTransaction(async (db) => {
      const booking = await db.get('SELECT * FROM bookings WHERE id = ?', [bookingId]);
      if (!booking) {
        return { status: 404, error: 'Booking not found.' };
      }

      // Business rule: Only the user who made the booking can cancel it
      if (booking.user_id !== userId) {
        return { status: 403, error: 'You can only cancel your own bookings.' };
      }

      // Business rule: Cannot cancel twice
      if (booking.status === 'cancelled') {
        return { status: 400, error: 'This booking is already cancelled.' };
      }

      const event = await db.get('SELECT * FROM events WHERE id = ?', [booking.event_id]);
      if (!event) {
        return { status: 404, error: 'Associated event not found.' };
      }

      // Business rule: Only before the event starts
      if (new Date(event.event_date) <= new Date()) {
        return { status: 400, error: 'Cannot cancel a booking after the event has started.' };
      }

      const cancelResult = await db.run(
        "UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = 'confirmed'",
        [bookingId]
      );

      if (cancelResult.changes === 0) {
        return { status: 400, error: 'This booking is already cancelled.' };
      }

      await db.run(
        'UPDATE events SET seats_available = seats_available + ? WHERE id = ?',
        [booking.tickets, booking.event_id]
      );

      const updatedBooking = await db.get('SELECT * FROM bookings WHERE id = ?', [bookingId]);
      return { status: 200, data: updatedBooking };
    });

    if (outcome.error) {
      return res.status(outcome.status).json({ error: outcome.error });
    }
    return res.status(outcome.status).json(outcome.data);
  } catch (err) {
    return res.status(500).json({ error: 'Server error while cancelling booking.' });
  }
}

module.exports = {
  bookTickets,
  addSeats,
  getMyBookings,
  cancelBooking,
};
