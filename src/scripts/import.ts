import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../config/db";
import { Brand } from "../models/Brand";

type MongoOid = { $oid: string };

function normalizeId(doc: Record<string, unknown>): Record<string, unknown> {
  const id = doc._id;
  if (
    id &&
    typeof id === "object" &&
    "$oid" in (id as MongoOid) &&
    typeof (id as MongoOid).$oid === "string"
  ) {
    return { ...doc, _id: new mongoose.Types.ObjectId((id as MongoOid).$oid) };
  }
  return doc;
}

async function importBrands(): Promise<void> {
  await connectDB();

  const filePath = path.resolve(process.cwd(), "brands.json");
  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as Record<
    string,
    unknown
  >[];

  const documents = raw.map((doc) => normalizeId(doc));

  await Brand.collection.deleteMany({});
  await Brand.collection.insertMany(documents);

  console.log(`Imported ${documents.length} brand documents from brands.json`);

  await disconnectDB();
}

importBrands().catch((error) => {
  console.error("Import failed:", error);
  process.exit(1);
});
