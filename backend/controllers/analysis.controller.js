// CONTROLLER: reads the request, calls the service, sends the response.

// TODO 1: import createAnalysis and getAnalysis from '../services/analysis.service.js'

// TODO 2: export an async function postAnalysis(req, res)
//         - read market_id and date from req.body ?? {} (body is undefined if no JSON is sent)
//         - if either is missing, return a 400 with an error message (don't forget the return)
//         - await createAnalysis(...)
//         - log it: req.log.info({ analysisId: analysis.id }, 'analysis queued')
//         - respond with 202 and { id, status }

// TODO 3: export an async function getAnalysisById(req, res)
//         - read the id from req.params
//         - await getAnalysis(id)
//         - if nothing was found, return a 404 with an error message
//         - otherwise respond with the analysis (200 is the default)

// No try/catch needed: Express 5 sends async errors to the error handler in app.js.
