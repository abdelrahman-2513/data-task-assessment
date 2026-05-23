import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../config/db";
import { Brand } from "../models/Brand";
import {
  getLegacyUnsetFields,
  RawBrandDocument,
  summarizeRawBrand,
  transformRawBrand,
} from "../utils/transformBrand";

async function transformBrands(): Promise<void> {
  await connectDB();

  const rawDocs = (await Brand.collection
    .find({})
    .toArray()) as RawBrandDocument[];

  console.log(`Transforming ${rawDocs.length} documents in-place...`);

  for (const raw of rawDocs) {
    const transformed = transformRawBrand(raw);

    const validated = new Brand(transformed);
    await validated.validate();

    const result = await Brand.collection.updateOne(
      { _id: raw._id as mongoose.Types.ObjectId },
      {
        $set: transformed,
        $unset: getLegacyUnsetFields(),
      }
    );

    console.log(
      `  _id=${String(raw._id)} | ${JSON.stringify({
        before: summarizeRawBrand(raw),
        after: transformed,
        modified: result.modifiedCount,
      })}`
    );
  }

  console.log("In-place transformation complete.");

  await disconnectDB();
}

transformBrands().catch((error) => {
  console.error("Transform failed:", error);
  process.exit(1);
});
