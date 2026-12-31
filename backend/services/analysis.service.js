// SERVICE: stores and finds analyses. No req or res in this file.
import { isDatabaseDown } from "../config/db.js";
import { Analysis } from "../models/analysis.model.js";

// Tells the controller that MongoDB is down, without exposing Mongoose to it.
export class DatabaseUnavailableError extends Error {}

// Longer than serverSelectionTimeoutMS, but still under the 2 second limit.
const QUERY_TIMEOUT_MS = 1800;

// Runs a database call. If MongoDB can't be reached, or is connected but
// doesn't answer in time, it throws DatabaseUnavailableError.
const runQuery = async (query) => {
  let timer;
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(
      () => reject(new DatabaseUnavailableError("Database timed out")),
      QUERY_TIMEOUT_MS,
    );
  });

  try {
    // Whichever finishes first wins.
    return await Promise.race([query(), timeout]);
  } catch (err) {
    if (isDatabaseDown(err)) {
      throw new DatabaseUnavailableError("Database unavailable", {
        cause: err,
      });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

// Turn a MongoDB document into the shape the API returns:
// _id becomes id, and __v is left out.
//doc is short for document, MongoDB's word for one saved record (like a row in a SQL table)
const toAnalysis = (doc) => ({
  id: doc._id,
  market_id: doc.market_id,
  date: doc.date,
  status: doc.status,
});

// The model fills in the id and the "queued" status.
export const createAnalysis = async ({ market_id, date }) => {
  const doc = await runQuery(() => Analysis.create({ market_id, date }));
  return toAnalysis(doc);
};

// Returns null if no analysis has this id.
export const getAnalysis = async (id) => {
  const doc = await runQuery(() => Analysis.findById(id));
  return doc ? toAnalysis(doc) : null;
};
