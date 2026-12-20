const env = require('./config/env');
const { pool, ensureDatabaseAndSchema } = require('./config/db');
const { createApp } = require('./app');

async function startServer() {
  await ensureDatabaseAndSchema();
  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`[Aurelian Auth API] Running on http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`[Aurelian Auth API] Allowed CORS origins: ${env.allowedOrigins.join(', ')}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[Aurelian Auth API] Received ${signal}. Shutting down gracefully...`);
    app.locals.sessionStore?.stopCleanup();
    server.close(async () => {
      try {
        await pool.end();
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[Aurelian Auth API] Failed to start server:', err.message);
  console.error(
    'Verify MySQL is running and credentials in backend/.env are correct before starting.'
  );
  process.exit(1);
});
