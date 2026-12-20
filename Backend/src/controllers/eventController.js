const { getDb } = require('../config/db');

function isValidDateString(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}

// Normalize YYYY-MM-DD date filters so endDate covers the whole day
function normalizeDateParam(value, endOfDay = false) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return endOfDay ? `${trimmed}T23:59:59.999Z` : `${trimmed}T00:00:00.000Z`;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

// POST /api/events (Admin only)
async function createEvent(req, res) {
  try {
    const {
      event_code,
      name,
      venue,
      category,
      event_date,
      ticket_price,
      seats_available,
      description = '',
    } = req.body || {};

    const cleanCode = typeof event_code === 'string' ? event_code.trim() : '';
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanVenue = typeof venue === 'string' ? venue.trim() : '';
    const cleanCategory = typeof category === 'string' ? category.trim().toLowerCase() : '';
    const cleanDesc = typeof description === 'string' ? description.trim() : '';

    if (
      !cleanCode ||
      !cleanName ||
      !cleanVenue ||
      !cleanCategory ||
      !event_date ||
      ticket_price === undefined ||
      seats_available === undefined
    ) {
      return res.status(400).json({ error: 'All event fields are required.' });
    }

    if (!isValidDateString(event_date)) {
      return res.status(400).json({ error: 'Please provide a valid event date and time.' });
    }

    if (typeof ticket_price !== 'number' || !Number.isFinite(ticket_price) || ticket_price < 0) {
      return res.status(400).json({ error: 'Ticket price must be a number of 0 or more.' });
    }

    if (!Number.isInteger(seats_available) || seats_available < 0) {
      return res.status(400).json({ error: 'Seats available must be a whole number (0 or more).' });
    }

    const db = await getDb();

    // Business rule: Unique event code
    const existing = await db.get('SELECT id FROM events WHERE event_code = ?', [cleanCode]);
    if (existing) {
      return res.status(409).json({ error: `Event code "${cleanCode}" already exists.` });
    }

    const isoDate = new Date(event_date).toISOString();
    const normalizedPrice = Number(ticket_price.toFixed(2));

    const result = await db.run(
      `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [cleanCode, cleanName, cleanVenue, cleanCategory, isoDate, normalizedPrice, seats_available, cleanDesc]
    );

    const newEvent = await db.get('SELECT * FROM events WHERE id = ?', [result.lastID]);
    return res.status(201).json(newEvent);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'An event with that event code already exists.' });
    }
    return res.status(500).json({ error: 'Server error while creating event.' });
  }
}

// GET /api/events (Upcoming events only)
async function getUpcomingEvents(req, res) {
  try {
    const db = await getDb();
    const events = await db.all(
      `SELECT * FROM events
       WHERE datetime(event_date) > datetime('now')
       ORDER BY datetime(event_date) ASC`
    );
    return res.status(200).json(events);
  } catch (err) {
    return res.status(500).json({ error: 'Server error while fetching events.' });
  }
}

// GET /api/events/search?name=...&venue=...&category=...&startDate=...&endDate=...&minPrice=...&maxPrice=...&upcoming=true
async function searchEvents(req, res) {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice, upcoming } = req.query;

    const conditions = [];
    const params = [];

    if (upcoming === 'true') {
      conditions.push("datetime(event_date) > datetime('now')");
    }
    if (name && String(name).trim()) {
      conditions.push('LOWER(name) LIKE LOWER(?)');
      params.push(`%${String(name).trim()}%`);
    }
    if (venue && String(venue).trim()) {
      conditions.push('LOWER(venue) LIKE LOWER(?)');
      params.push(`%${String(venue).trim()}%`);
    }
    if (category && String(category).trim()) {
      conditions.push('LOWER(category) = LOWER(?)');
      params.push(String(category).trim());
    }
    if (startDate) {
      const normalizedStart = normalizeDateParam(String(startDate), false);
      if (!normalizedStart) {
        return res.status(400).json({ error: 'Invalid startDate filter.' });
      }
      conditions.push('datetime(event_date) >= datetime(?)');
      params.push(normalizedStart);
    }
    if (endDate) {
      const normalizedEnd = normalizeDateParam(String(endDate), true);
      if (!normalizedEnd) {
        return res.status(400).json({ error: 'Invalid endDate filter.' });
      }
      conditions.push('datetime(event_date) <= datetime(?)');
      params.push(normalizedEnd);
    }
    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isFinite(min) || min < 0) {
        return res.status(400).json({ error: 'minPrice must be a valid non-negative number.' });
      }
      conditions.push('ticket_price >= ?');
      params.push(min);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isFinite(max) || max < 0) {
        return res.status(400).json({ error: 'maxPrice must be a valid non-negative number.' });
      }
      conditions.push('ticket_price <= ?');
      params.push(max);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const db = await getDb();
    const events = await db.all(
      `SELECT * FROM events ${whereClause} ORDER BY datetime(event_date) ASC`,
      params
    );

    return res.status(200).json(events);
  } catch (err) {
    return res.status(500).json({ error: 'Server error while searching events.' });
  }
}

// PUT /api/events/:id (Admin only)
async function updateEvent(req, res) {
  try {
    const { id } = req.params;
    const db = await getDb();

    const existingEvent = await db.get('SELECT * FROM events WHERE id = ?', [id]);
    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const body = req.body || {};
    const event_code =
      body.event_code !== undefined ? String(body.event_code).trim() : existingEvent.event_code;
    const name = body.name !== undefined ? String(body.name).trim() : existingEvent.name;
    const venue = body.venue !== undefined ? String(body.venue).trim() : existingEvent.venue;
    const category =
      body.category !== undefined
        ? String(body.category).trim().toLowerCase()
        : existingEvent.category;
    const event_date =
      body.event_date !== undefined ? body.event_date : existingEvent.event_date;
    const ticket_price =
      body.ticket_price !== undefined ? body.ticket_price : existingEvent.ticket_price;
    const seats_available =
      body.seats_available !== undefined ? body.seats_available : existingEvent.seats_available;
    const description =
      body.description !== undefined
        ? String(body.description).trim()
        : existingEvent.description || '';

    if (!event_code || !name || !venue || !category) {
      return res.status(400).json({ error: 'Event code, name, venue, and category cannot be empty.' });
    }

    if (!isValidDateString(event_date)) {
      return res.status(400).json({ error: 'Please provide a valid event date and time.' });
    }

    if (typeof ticket_price !== 'number' || !Number.isFinite(ticket_price) || ticket_price < 0) {
      return res.status(400).json({ error: 'Ticket price must be a number of 0 or more.' });
    }

    if (!Number.isInteger(seats_available) || seats_available < 0) {
      return res.status(400).json({ error: 'Seats available must be a whole number (0 or more).' });
    }

    // Check if another event already uses the updated event_code
    if (event_code !== existingEvent.event_code) {
      const duplicate = await db.get(
        'SELECT id FROM events WHERE event_code = ? AND id != ?',
        [event_code, id]
      );
      if (duplicate) {
        return res.status(409).json({ error: `Event code "${event_code}" already exists.` });
      }
    }

    const isoDate = new Date(event_date).toISOString();
    const normalizedPrice = Number(ticket_price.toFixed(2));

    await db.run(
      `UPDATE events
       SET event_code = ?, name = ?, venue = ?, category = ?, event_date = ?, ticket_price = ?, seats_available = ?, description = ?
       WHERE id = ?`,
      [event_code, name, venue, category, isoDate, normalizedPrice, seats_available, description, id]
    );

    const updated = await db.get('SELECT * FROM events WHERE id = ?', [id]);
    return res.status(200).json(updated);
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'An event with that event code already exists.' });
    }
    return res.status(500).json({ error: 'Server error while updating event.' });
  }
}

// DELETE /api/events/:id (Admin only)
async function deleteEvent(req, res) {
  try {
    const { id } = req.params;
    const db = await getDb();

    const existingEvent = await db.get('SELECT id FROM events WHERE id = ?', [id]);
    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    await db.run('DELETE FROM events WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Event deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Server error while deleting event.' });
  }
}

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
};
