// CONTROLLER: reads the request, calls the service, sends the response.

// TODO 1: import createAnalysis and getAnalysis from '../services/analysis.service.js'
import {
  createAnalysis,
  getAnalysis,
  DatabaseUnavailableError,
} from "../services/analysis.service.js";

// TODO 2: export an async function postAnalysis(req, res)
//         - read market_id and date from req.body ?? {} (body is undefined if no JSON is sent)
//         - if either is missing, return a 400 with an error message (don't forget the return)
//         - await createAnalysis(...)
//         - log it: req.log.info({ analysisId: analysis.id }, 'analysis queued')
//         - respond with 202 and { id, status }
export const postAnalysis = async (req, res) => {
  try {
    const { market_id, date } = req.body ?? {};
    if (!market_id || !date) {
      return res.status(400).json({ error: "market_id or date missing" });
    }
    // pass the req body data into the createAnalysis function as one object
    const analysis = await createAnalysis({ market_id, date });
    // log the req that we are making to this function with our arguments
    req.log.info({ analysisId: analysis.id }, "analysis successfully queued");
    // return successful response when we make the call
    return res.status(202).json({ id: analysis.id, status: analysis.status });
  } catch (err) {
    // log the error with pino, then send a response so the client is not left waiting
    req.log.error({ err }, "failed to create analysis");
    if (err instanceof DatabaseUnavailableError) {
      return res.status(503).json({ error: "Database unavailable, try again" });
    }
    return res.status(500).json({ error: "Could not create analysis" });
  }
};

// TODO 3: export an async function getAnalysisById(req, res)
//         - read the id from req.params
//         - await getAnalysis(id)
//         - if nothing was found, return a 404 with an error message
//         - otherwise respond with the analysis (200 is the default)
export const getAnalysisById = async (req, res) => {
  // going to also incorporate a try and catch here as such
  try {
    // read the id from the url, for example /analyses/abc
    const { id } = req.params;
    const analysis = await getAnalysis(id);
    // guard: an id was sent but no analysis has it
    if (!analysis) {
      req.log.warn({ analysisId: id }, "analysis not found");
      return res.status(404).json({ error: "Analysis not found" });
    }
    // found it, 200 is the default status
    return res.json(analysis);
  } catch (err) {
    req.log.error({ err }, "failed to get analysis");
    if (err instanceof DatabaseUnavailableError) {
      return res.status(503).json({ error: "Database unavailable, try again" });
    }
    return res.status(500).json({ error: "Could not get analysis" });
  }
};
