import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/brands-db";

export async function connectDB(): Promise<void> {
  await mongoose.connect(MONGODB_URI);
  console.log(`Connected to MongoDB: ${MONGODB_URI}`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  console.log("Disconnected from MongoDB");
}
