import fs from "fs";
import path from "path";
import { connectDB, disconnectDB } from "../config/db";
import { Brand } from "../models/Brand";

async function exportBrands(): Promise<void> {
  await connectDB();

  const brands = await Brand.find({}).lean();
  const outPath = path.resolve(process.cwd(), "exported-brands.json");

  fs.writeFileSync(outPath, JSON.stringify(brands, null, 2), "utf-8");

  console.log(`Exported ${brands.length} documents to ${outPath}`);

  await disconnectDB();
}

exportBrands().catch((error) => {
  console.error("Export failed:", error);
  process.exit(1);
});
