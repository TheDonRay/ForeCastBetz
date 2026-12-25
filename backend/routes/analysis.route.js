// ROUTE: connects each URL to a controller function.

// TODO 1: import { Router } from 'express'
import {Router} from 'express'; 
// TODO 2: import postAnalysis and getAnalysisById from '../controllers/analysis.controller.js'
import {postAnalysis, getAnalysisById} from '../controllers/analysis.controller.js'; 
// TODO 3: create and export a router named analysisRouter
const analysisRouter = Router(); 
// TODO 4: connect the routes (/analyses comes from app.js, so leave it out here)
//         - POST '/'    -> postAnalysis
//         - GET  '/:id' -> getAnalysisById
analysisRouter.post('/', postAnalysis); 

analysisRouter.get('/:id', getAnalysisById); 

// TODO 5: in app.js, import analysisRouter and mount it at '/analyses', ABOVE the 404 handler
export default analysisRouter; 

// TODO 6: test it
//         - POST with market_id and date -> 202 with id and status
//         - POST with a missing field    -> 400
//         - GET with the returned id     -> 200
//         - GET with a fake id           -> 404
