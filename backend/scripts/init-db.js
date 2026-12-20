const { pool, ensureDatabaseAndSchema } = require('../src/config/db');

async function init() {
  await ensureDatabaseAndSchema();
  console.log('[db:init] Database and schema tables are ready.');
  await pool.end();
}

init().catch((err) => {
  console.error('[db:init] Failed:', err.message);
  process.exit(1);
});
