require('dotenv').config();

const app = require('./src/app');
const { initDatabase } = require('./src/db/initDb');

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    await initDatabase({ seedIfEmpty: true });
  } catch (err) {
    console.warn('Warning: Auto-initialization of MySQL could not complete:', err.message);
    console.warn('Check .env DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME.');
  }

  app.listen(PORT, () => {
    console.log(`ScholarSync SMS server running at http://localhost:${PORT}`);
  });
}

startServer();
