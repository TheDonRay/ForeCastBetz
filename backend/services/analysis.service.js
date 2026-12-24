// SERVICE: stores and finds analyses. No req or res in this file.

// TODO 1: import randomUUID from 'node:crypto'
import { randomUUID } from "node:crypto";

// TODO 2: create a Map named analyses, outside any function so it persists between requests
//         key = analysis id, value = the whole analysis object
//         (temporary: MongoDB replaces it in Phase 2)
const Analyses = new Map();

// // represent key and value example here as such
// Analyses.set("dfsbdudf", {
//   id: "dfsbdudf",
//   market_id: "DFBHDFH-SDKJ-K15",
//   date: "2026-12-23",
//   status: "queued",
// });

// // just a simple check to make sure that we get that specific object for the id that we want to get information for.
// console.log(Analyses.get("dfsbdudf"));

// TODO 3: export an async function createAnalysis({ market_id, date })
//         - generate an id with randomUUID()
//         - build the object: id, market_id, date, status: 'queued'
//         - save it in the Map with .set()
//         - return the object
export const createAnalysis = async ({ market_id, date }) => {
  // id generated here
  const idGenerated = randomUUID();
  //check for id valid
  // console.log(`id generated: ${idGenerated}`);
  // definet the analysis object here as such:
  const analysisObject = {
    id: idGenerated,
    market_id: market_id,
    date: date,
    status: "queued",
  };
  // input that into the map here as such
  // console.log("Analysis Object created successfully");
  //save it into the map
  Analyses.set(idGenerated, analysisObject);
  //return the object here as such
  return analysisObject;
};

// test run below for the function we just worked on
// going to go ahead and invoke this function here as such
// const testRun = await createAnalysis({
//     market_id: 'DFBHDFH-SDKJ-K15',
//     date: '2026-12-23'
// });

//log it now
// console.log(testRun);

// TODO 4: export an async function getAnalysis(id)
//         - return what the Map has for that id (undefined if there is no match)
export const getAnalysis = async (id) => {
  return Analyses.get(id);
};
