import express from 'express';
import pinoHttp from 'pino-http';
import { logger } from './config/logger.js';

export const app = express();


app.use(express.json());
app.use(pinoHttp({ logger }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Any route not matched above.
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

//implement defined routes here call them. 

// Error handler: Express recognizes it by its 4 arguments.
// In Express 5, errors thrown in async handlers land here automatically.
app.use((err, req, res, next) => {
  req.log.error({ err }, 'unhandled error');
  res.status(err.status ?? 500).json({ error: 'Internal server error' });
});

