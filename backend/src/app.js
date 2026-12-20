const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const session = require('express-session');

const env = require('./config/env');
const MySQLSessionStore = require('./session/mysqlSessionStore');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const adminRoutes = require('./routes/adminRoutes');

function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.isProduction) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server requests (curl, test scripts) without Origin header.
        if (!origin || env.allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        const corsError = new Error('Origin not allowed by CORS policy.');
        corsError.statusCode = 403;
        return callback(corsError);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '16kb' }));
  app.use(express.urlencoded({ extended: false, limit: '16kb' }));

  const sessionStore = new MySQLSessionStore({
    defaultTtlMs: env.session.ttlMs,
  });

  app.use(
    session({
      name: env.session.cookieName,
      secret: env.session.secret,
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        httpOnly: true,
        secure: env.session.cookieSecure,
        sameSite: env.session.cookieSameSite,
        maxAge: env.session.ttlMs,
        path: '/',
      },
    })
  );

  app.use('/api', apiLimiter);

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      success: true,
      status: 'ok',
      service: 'aurelian-auth-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  app.locals.sessionStore = sessionStore;
  return app;
}

module.exports = { createApp };
