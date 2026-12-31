import mongoose from "mongoose";
import { logger } from "./logger.js";

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not set");

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 1500,
    bufferCommands: false,
  });
  logger.info("MongoDB connected");
}

// True when an error means MongoDB can't be reached, not that our code is wrong.
export function isDatabaseDown(err) {
  return (
    mongoose.connection.readyState !== mongoose.ConnectionStates.connected ||
    err instanceof mongoose.mongo.MongoNetworkError ||
    err instanceof mongoose.mongo.MongoServerSelectionError
  );
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
