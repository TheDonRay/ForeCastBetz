// SERVICE: stores and finds analyses. No req or res in this file.

// TODO 1: import randomUUID from 'node:crypto'

// TODO 2: create a Map named analyses, outside any function so it persists between requests
//         key = analysis id, value = the whole analysis object
//         (temporary: MongoDB replaces it in Phase 2)

// TODO 3: export an async function createAnalysis({ market_id, date })
//         - generate an id with randomUUID()
//         - build the object: id, market_id, date, status: 'queued'
//         - save it in the Map with .set()
//         - return the object

// TODO 4: export an async function getAnalysis(id)
//         - return what the Map has for that id (undefined if there is no match)
