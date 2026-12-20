const bcrypt = require('bcryptjs');
const { getDb, closeDb } = require('./db');

function daysFromNow(days, hour = 18, minute = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, minute, 0, 0);
  return date.toISOString();
}

const SAMPLE_EVENTS = [
  {
    event_code: 'CON-2027-SUN',
    name: 'Sunburn Electric Nights',
    venue: 'Gachibowli Arena, Hyderabad',
    category: 'concert',
    event_date: daysFromNow(14, 13, 30),
    ticket_price: 1899,
    seats_available: 120,
    description:
      'High-voltage electronic music festival featuring headline DJs, 360-degree laser production, and curated food villages.',
  },
  {
    event_code: 'CONF-2027-AI',
    name: 'FutureStack AI & Cloud Summit',
    venue: 'HITEX Exhibition Center, Hyderabad',
    category: 'conference',
    event_date: daysFromNow(21, 4, 30),
    ticket_price: 2499,
    seats_available: 65,
    description:
      'Full-day builder summit covering generative AI architectures, distributed systems, and hands-on cloud workshops.',
  },
  {
    event_code: 'SPT-2027-DERBY',
    name: 'Deccan Premier Night Cricket',
    venue: 'Rajiv Gandhi Intl Stadium, Hyderabad',
    category: 'sports',
    event_date: daysFromNow(9, 14, 0),
    ticket_price: 999,
    seats_available: 8,
    description:
      'Floodlit T20 showdown under the stars with fan zones, live dugout commentary, and stadium giveaways.',
  },
  {
    event_code: 'THT-2027-ECHO',
    name: 'Echoes of the Courtyard',
    venue: 'Shilpakala Vedika, Hyderabad',
    category: 'theatre',
    event_date: daysFromNow(18, 12, 30),
    ticket_price: 750,
    seats_available: 42,
    description:
      'An acclaimed contemporary stage drama blending live classical percussion with evocative visual storytelling.',
  },
  {
    event_code: 'CON-2027-INDIE',
    name: 'Harbor Sunset Indie Sessions',
    venue: 'Beach Road Amphitheatre, Visakhapatnam',
    category: 'concert',
    event_date: daysFromNow(27, 12, 0),
    ticket_price: 1299,
    seats_available: 0,
    description:
      'Acoustic indie and folk showcase overlooking the bay at golden hour with four celebrated touring bands.',
  },
  {
    event_code: 'CONF-2027-DES',
    name: 'Craft & Pixels Design Week',
    venue: 'Novotel Convention Hall, Vijayawada',
    category: 'conference',
    event_date: daysFromNow(34, 5, 0),
    ticket_price: 1499,
    seats_available: 90,
    description:
      'Interactive talks and portfolio reviews led by product designers, typographers, and accessibility engineers.',
  },
  {
    event_code: 'SPT-2027-RUN',
    name: 'Coastal Sunrise Half Marathon',
    venue: 'RK Beach Promenade, Visakhapatnam',
    category: 'sports',
    event_date: daysFromNow(40, 0, 30),
    ticket_price: 650,
    seats_available: 150,
    description:
      'Chip-timed 21K, 10K, and 5K runs along the shoreline. Includes finisher medal, hydration stations, and race tee.',
  },
  {
    event_code: 'THT-2027-IMPROV',
    name: 'Spotlight Comedy & Improv Gala',
    venue: 'Ravindra Bharathi, Hyderabad',
    category: 'theatre',
    event_date: daysFromNow(11, 14, 30),
    ticket_price: 599,
    seats_available: 14,
    description:
      'Unscripted musical improv, rapid-fire stand-up sets, and audience-inspired theatre sketches all evening.',
  },
];

async function seedIfEmpty() {
  const db = await getDb();
  const userCount = await db.get('SELECT COUNT(*) AS count FROM users');
  const eventCount = await db.get('SELECT COUNT(*) AS count FROM events');

  if (userCount.count === 0) {
    const adminHash = await bcrypt.hash('admin123', 10);
    const userHash = await bcrypt.hash('user123', 10);

    await db.run(
      'INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin Manager', 'admin@eventpass.com', adminHash, 'admin']
    );
    await db.run(
      'INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Demo Explorer', 'user@eventpass.com', userHash, 'user']
    );
    console.log('Seeded demo accounts (admin@eventpass.com / user@eventpass.com).');
  }

  if (eventCount.count === 0) {
    for (const ev of SAMPLE_EVENTS) {
      await db.run(
        `INSERT OR IGNORE INTO events
         (event_code, name, venue, category, event_date, ticket_price, seats_available, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ev.event_code,
          ev.name,
          ev.venue,
          ev.category,
          ev.event_date,
          ev.ticket_price,
          ev.seats_available,
          ev.description,
        ]
      );
    }
    console.log(`Seeded ${SAMPLE_EVENTS.length} sample upcoming events.`);
  }
}

if (require.main === module) {
  seedIfEmpty()
    .then(async () => {
      console.log('Database seeding complete.');
      await closeDb();
    })
    .catch(async (err) => {
      console.error('Failed to seed database:', err);
      await closeDb();
      process.exit(1);
    });
}

module.exports = { seedIfEmpty, SAMPLE_EVENTS };
