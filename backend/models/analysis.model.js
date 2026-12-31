// import random id fields into the database to make sure we can track ID's
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema({
  // schema takes in the following fields here _id, market_id, date, status and all of that
  _id: {
    type: String,
    default: randomUUID,
  },
  market_id: {
    required: true,
    type: String,
  },
  date: {
    type: String,
    required: true,
  },
  status: {
    required: true,
    type: String,
    enum: [`queued`, `running`, `done`, `failed`],
    default: "queued",
  },
});

export const Analysis = mongoose.model("Analysis", analysisSchema);
