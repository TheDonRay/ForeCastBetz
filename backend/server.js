import "dotenv/config"; // first, so env vars are set before the logger loads
import { app } from "./app.js";
import { logger } from "./config/logger.js";

const PORT = Number(process.env.PORT ?? 3000);

const server = app.listen(PORT, () =>
  logger.info(
    { PORT },
    `Server running successfully on: http://localhost:${PORT}`,
  ),
);

// Stop taking new requests and let in-flight ones finish.
// Phase 3 will also close the BullMQ workers here.
function shutdown(signal) {
  logger.info({ signal }, "shutting down");
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
