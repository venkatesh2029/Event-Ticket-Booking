# Test Report — Event Ticket Booking System

Generated on **2026-12-20** via `npx jest --runInBand --coverage --verbose` (Node.js + Jest 30 + Supertest against isolated SQLite `test_booking.db`).

## Summary

| Metric | Result |
| :--- | :--- |
| **Test Suites** | **3 passed, 3 total** |
| **Tests** | **28 passed, 28 total** |
| **Snapshots** | 0 total |
| **Total Execution Time** | 8.068 s |
| **Frontend Lint (`oxlint`)** | 0 warnings, 0 errors (25 files) |
| **Frontend Production Build (`vite build`)** | Passed cleanly |

## Test Suites

### 1. Auth API (`tests/auth.test.js`) — 7 passed
- `POST /api/auth/register` creates a new user and returns JWT (212 ms)
- `POST /api/auth/register` rejects invalid email or short password (29 ms)
- `POST /api/auth/register` rejects duplicate email (case-insensitive) (14 ms)
- `POST /api/auth/login` succeeds with valid credentials (299 ms)
- `POST /api/auth/login` rejects wrong password (188 ms)
- `GET /api/auth/me` returns the logged-in user profile (14 ms)
- `GET /api/auth/me` blocks missing token (11 ms)

### 2. Events API (`tests/event.test.js`) — 9 passed
- Blocks unauthenticated access to `GET /api/events` (13 ms)
- Blocks normal user from creating an event (Admin only) (16 ms)
- Admin can create an event (21 ms)
- Rejects duplicate `event_code` (13 ms)
- `GET /api/events` returns only upcoming events (30 ms)
- `GET /api/events/search` filters by category, price, inclusive `endDate`, and `upcoming` (13 ms)
- Admin update rejects negative price and duplicate `event_code` (26 ms)
- Admin can update an event (25 ms)
- Admin can delete an event (19 ms)

### 3. Bookings API (`tests/booking.test.js`) — 12 passed
- Rejects booking for a past event (20 ms)
- Rejects non-integer, decimal, or zero tickets (32 ms)
- Rejects booking more tickets than available seats (15 ms)
- User can book tickets and seats decrease (45 ms)
- Admin can add seats to an event (21 ms)
- Non-admin cannot add seats (13 ms)
- User can view their own bookings (20 ms)
- Blocks another user from cancelling someone else's booking (19 ms)
- Owner can cancel booking and seats return (58 ms)
- Cannot cancel the same booking twice (20 ms)
- Cannot cancel a booking after the event has started (23 ms)
- Prevents overselling on concurrent bookings (145 ms)

## Code Coverage

| File | % Stmts | % Branch | % Funcs | % Lines |
| :--- | ---: | ---: | ---: | ---: |
| **All files** | **80.72** | **63.86** | **85.71** | **81.35** |
| `src/app.js` | 76.19 | 0.00 | 0.00 | 76.19 |
| `src/config/db.js` | 88.23 | 62.50 | 83.33 | 87.87 |
| `src/controllers/authController.js` | 82.69 | 66.66 | 100.00 | 82.69 |
| `src/controllers/bookingController.js` | 85.71 | 77.77 | 100.00 | 85.71 |
| `src/controllers/eventController.js` | 70.37 | 59.44 | 100.00 | 71.96 |
| `src/middleware/adminMiddleware.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/middleware/authMiddleware.js` | 90.90 | 100.00 | 100.00 | 90.90 |
| `src/routes/authRoutes.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/routes/bookingRoutes.js` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/routes/eventRoutes.js` | 100.00 | 100.00 | 100.00 | 100.00 |
