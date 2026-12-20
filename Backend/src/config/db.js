const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

// Decide which database file to use:
// Use a separate test file during Jest tests so we never mess up real data.
const dbPath =
  process.env.NODE_ENV === 'test'
    ? path.join(__dirname, '..', '..', 'test_booking.db')
    : path.join(__dirname, '..', '..', 'booking.db');

let dbInstance = null;

async function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  // Turn on foreign keys and a busy timeout for safer concurrent requests
  await dbInstance.exec('PRAGMA foreign_keys = ON;');
  await dbInstance.exec('PRAGMA busy_timeout = 5000;');

  // Create the 3 required tables if they do not exist yet
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      venue TEXT NOT NULL,
      category TEXT NOT NULL,
      event_date TEXT NOT NULL,
      ticket_price REAL NOT NULL,
      seats_available INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      tickets INTEGER NOT NULL,
      total_price REAL NOT NULL,
      booked_at TEXT NOT NULL DEFAULT (datetime('now')),
      status TEXT NOT NULL DEFAULT 'confirmed',
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );
  `);

  // Backward-compatible migration: add description column to existing databases
  const columns = await dbInstance.all('PRAGMA table_info(events);');
  const hasDescription = columns.some((col) => col.name === 'description');
  if (!hasDescription) {
    await dbInstance.exec(
      "ALTER TABLE events ADD COLUMN description TEXT NOT NULL DEFAULT '';"
    );
  }

  return dbInstance;
}

let txQueue = Promise.resolve();

// Serialize SQLite transactions on the shared connection so concurrent
// bookings/cancellations cannot interleave or oversell seats.
function withTransaction(work) {
  const run = txQueue.then(async () => {
    const db = await getDb();
    await db.exec('BEGIN IMMEDIATE;');
    try {
      const result = await work(db);
      await db.exec('COMMIT;');
      return result;
    } catch (err) {
      try {
        await db.exec('ROLLBACK;');
      } catch {
        // Ignore rollback failure if transaction already closed
      }
      throw err;
    }
  });
  txQueue = run.catch(() => {});
  return run;
}

async function closeDb() {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
  }
}

module.exports = { getDb, withTransaction, closeDb };
