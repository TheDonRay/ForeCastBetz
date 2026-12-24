// SERVICE: stores and finds analyses. No req or res in this file.

// TODO 1: import randomUUID from 'node:crypto' 
import { randomUUID } from 'node:crypto';

// TODO 2: create a Map named analyses, outside any function so it persists between requests
//         key = analysis id, value = the whole analysis object
//         (temporary: MongoDB replaces it in Phase 2) 
const Analyses = new Map();  

// represent key and value example here as such 
Analyses.set('dfsbdudf', {
    id: 'dfsbdudf', 
    market_id: 'DFBHDFH-SDKJ-K15', 
    date: '2026-12-23', 
    status: 'queued', 
}); 

// just a simple check to make sure that we get that specific object for the id that we want to get information for. 
console.log(Analyses.get('dfsbdudf')); 

// TODO 3: export an async function createAnalysis({ market_id, date })
//         - generate an id with randomUUID()
//         - build the object: id, market_id, date, status: 'queued'
//         - save it in the Map with .set()
//         - return the object
export async function createAnalysis({ market_id, date}) { 
    const idGenerated = randomUUID(); 
    console.log(`id generated: ${idGenerated}`); 
    // definet the analysis object here as such:  
    let analysisObject = { 
        id: idGenerated, 
        marketID: market_id, 
        date: date,  
        statues: 'queued', 
    }   
    // input that into the map here as such 
    console.log('Analysis Object created successfully'); 
    //save it into the map 
    Analyses.set(analysisObject); 
    //return the object here as such 
    return analysisObject; 
}

// TODO 4: export an async function getAnalysis(id)
//         - return what the Map has for that id (undefined if there is no match)
