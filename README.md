# EventPass — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Node.js, Express 5, SQLite**, and **React 19, Vite, Tailwind CSS v4**. Designed with a warm, print-inspired box-office interface (`Fraunces` serif headings, `DM Sans` UI text, `IBM Plex Mono` event codes and pass references, matte letterpress category posters, and printed ticket stubs).

## Features

### Backend API (RESTful)
- **Database**: Persistent SQLite (`booking.db`) with foreign keys enabled, busy timeout, and backward-compatible schema migration.
- **Authentication (`JWT` + `bcryptjs`)**:
  - `POST /api/auth/register` — Register a Member or Admin account with email format, password length, and case-insensitive uniqueness validation.
  - `POST /api/auth/login` — Authenticate and receive a 24-hour signed JWT.
  - `GET /api/auth/me` — Retrieve the currently authenticated user profile.
- **Events (Protected by JWT)**:
  - `POST /api/events` *(Admin only)* — Add a new event with unique `event_code` enforcement.
  - `GET /api/events` — List all upcoming events ordered by date.
  - `GET /api/events/search` — Filter by `name`, `venue`, `category`, `startDate`, `endDate` (inclusive end of day), `minPrice`, `maxPrice`, and optional `upcoming=true`.
  - `PUT /api/events/:id` *(Admin only)* — Update event details with validation and unique code check.
  - `DELETE /api/events/:id` *(Admin only)* — Delete an event.
- **Bookings (Protected by JWT)**:
  - `POST /api/events/:id/book` — Atomically book whole-number tickets (`>= 1`, `<= seats_available`, upcoming events only) inside a serialized SQLite transaction (`withTransaction`) to prevent overselling.
  - `POST /api/events/:id/add-seats` *(Admin only)* — Increase seat capacity for an event.
  - `GET /api/bookings/me` — View the logged-in user's bookings (confirmed and cancelled) with full event details.
  - `POST /api/bookings/:id/cancel` — Cancel only your own confirmed booking before the event starts and atomically return tickets to `seats_available`.

### Frontend SPA (React + Tailwind CSS v4)
- **Sign In & Registration**: Clean split layout with editorial box-office side panel, password visibility toggle, inline validation, role selection, and quick demo sign-in buttons.
- **Upcoming Events**: Category underline tabs (`All events`, `Concerts`, `Conferences`, `Sports`, `Theatre`), sorting, keyword search, expandable date/price/venue filters, and letterpress-style event cards with clear sold-out / started / low-seat states.
- **Booking Modal**: Ticket quantity stepper with preset chips (`1`, `2`, `4`, `6`), live total calculation, and confirmation summary.
- **My Bookings**: Summary ledger strip, underline status tabs (`All`, `Confirmed`, `Cancelled`), perforated ticket stubs with printable entry pass barcode modal, and cancellation confirmation dialog.
- **Admin Dashboard**: Summary ledger, search & status filters, clean event table, and modals for creating/editing events (timezone-safe local datetime conversion), adding seats, and deleting events.

## Project Structure

```text
Event-Ticket-Booking/
├── Backend/
│   ├── src/
│   │   ├── config/          # SQLite connection, migrations, transaction mutex, seed script
│   │   ├── controllers/     # Auth, Event, and Booking controllers
│   │   ├── middleware/      # JWT auth and Admin role guards
│   │   ├── routes/          # Express route definitions
│   │   ├── app.js           # Express app & error handling
│   │   └── server.js        # Server entrypoint (auto-seeds empty DB)
│   └── tests/               # Jest + Supertest integration test suites
├── Frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, Modal, EventCard, PosterArt, BookingModal, SearchFilterBar
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── pages/           # LoginPage, RegisterPage, EventsPage, MyBookingsPage, AdminDashboard
│   │   ├── services/        # Axios client with JWT interceptor & 401 redirect
│   │   └── utils/           # Category palettes, currency & timezone-safe date formatters
│   └── vite.config.js       # Vite + React + Tailwind CSS v4 plugin
├── prompts/                 # Place raw, unedited exported AI chat history here before submitting
├── TEST_REPORT.md           # Saved Jest + Supertest results and code coverage
└── README.md
```

## Local Setup & Running

### Prerequisites
- Node.js 18+ and npm

### 1. Backend
```bash
cd Backend
npm install
npm run seed   # Optional: server also auto-seeds on first start if DB is empty
npm run dev    # Starts API at http://localhost:5000 (or: npm start)
```

Create `Backend/.env`:
```env
PORT=5000
JWT_SECRET=your_secure_secret_key
```

### 2. Frontend
```bash
cd Frontend
npm install
npm run dev    # Starts SPA at http://localhost:5173
```

Optional: set `VITE_API_URL` in `Frontend/.env` to override the default backend URL (`http://localhost:5000/api`).

### Demo Accounts (Seeded Automatically)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Member (User)** | `user@eventpass.com` | `user123` |
| **Admin** | `admin@eventpass.com` | `admin123` |

## Screenshots

Add screenshots of the running app into `docs/screenshots/` and link them here before final submission:
- Login / Register screen
- Upcoming Events discovery & search filters
- Booking confirmation modal
- My Bookings ticket stubs & Entry Pass modal
- Admin Manage Events dashboard

## Test Report

See [TEST_REPORT.md](./TEST_REPORT.md) for the full Jest + Supertest test output and coverage table (**3/3 suites, 28/28 tests passing, 80.72% statement coverage, 100% function coverage across controllers, routes, and middleware**).

To re-run locally:
```bash
cd Backend
npm test
```

## Submission Checklist (Git Bundle)

Before submitting:
1. Drop your raw, unedited AI session exports (or share links) into `prompts/`.
2. Add app screenshots under `docs/screenshots/` and reference them above.
3. Commit all remaining changes and create a Git bundle:
   ```bash
   git bundle create <your-full-name>.bundle --all
   git bundle verify <your-full-name>.bundle
   ```

## My AI Usage

- **Tools Used**: Antigravity (AI coding assistant).
- **How It Was Used**:
  - Audited the existing Node.js/Express/SQLite backend and React/Vite frontend to identify case-sensitive filename mismatches, disconnected Tailwind CSS v4 configuration, admin edit-form timezone drift, missing validation rules, and a shared-connection SQLite transaction concurrency bug.
  - Implemented serialized SQLite transactions (`withTransaction`), added `GET /api/auth/me`, expanded Jest + Supertest integration tests (including concurrent booking oversell protection), added an idempotent seed script with demo accounts and 8 sample events, and saved the test/coverage report in `TEST_REPORT.md`.
  - Redesigned the React + Tailwind CSS v4 frontend into a cohesive, print-inspired editorial box-office interface with custom matte geometric poster art (`PosterArt.jsx`), printed ticket stubs, modal workflows, toast notifications, and zero lint warnings.
- **Reflection**: Using AI assistance sped up root-cause debugging—especially catching the concurrent SQLite transaction error through automated tests—and helped establish a restrained, consistent design system across all pages while keeping business logic clean and well-tested.
