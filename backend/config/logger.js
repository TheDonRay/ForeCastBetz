import pino from 'pino';

const isDev = process.env.NODE_ENV !== 'production';

// One shared logger for the whole backend. Import this; never use console.log.
export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: ['req.headers.authorization', 'req.headers.cookie'],
  // Readable, colored logs in development; raw JSON in production.
  transport: isDev ? { target: 'pino-pretty' } : undefined,
});
