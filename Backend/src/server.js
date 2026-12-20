require('dotenv').config({ quiet: true });
const app = require('./app');
const { getDb } = require('./config/db');
const { seedIfEmpty } = require('./config/seed');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await getDb();
    if (process.env.NODE_ENV !== 'test') {
      await seedIfEmpty();
    }
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
