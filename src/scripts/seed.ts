import path from "path";
import { faker } from "@faker-js/faker";
import * as XLSX from "xlsx";
import { connectDB, disconnectDB } from "../config/db";
import {
  Brand,
  MAX_YEAR_FOUNDED,
  MIN_NUMBER_OF_LOCATIONS,
  MIN_YEAR_FOUNDED,
} from "../models/Brand";
import { IBrand } from "../models/Brand";

interface SeedCase {
  brand: IBrand;
  caseDescription: string;
}

const seedCases: SeedCase[] = [
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({ min: 2020, max: MAX_YEAR_FOUNDED }),
      numberOfLocations: faker.number.int({ min: 1, max: 5 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Small startup — recent founding year, few locations",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: MIN_YEAR_FOUNDED,
      numberOfLocations: faker.number.int({ min: 10, max: 50 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Very old company — minimum valid yearFounded (1600)",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({ min: 1950, max: 1980 }),
      numberOfLocations: faker.number.int({ min: 500, max: 1000 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Large global chain — high numberOfLocations",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({
        min: MIN_YEAR_FOUNDED,
        max: MAX_YEAR_FOUNDED,
      }),
      numberOfLocations: MIN_NUMBER_OF_LOCATIONS,
      headquarters: faker.location.city(),
    },
    caseDescription: "Minimal locations — numberOfLocations at schema minimum (1)",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: MAX_YEAR_FOUNDED,
      numberOfLocations: faker.number.int({ min: 20, max: 100 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Max year edge case — yearFounded at current year",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({ min: 1990, max: 2010 }),
      numberOfLocations: faker.number.int({ min: 50, max: 150 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Mid-size regional brand — moderate year and locations",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({ min: 1920, max: 1940 }),
      numberOfLocations: faker.number.int({ min: 200, max: 400 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Historic brand — early 20th century founding",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({ min: 2015, max: 2019 }),
      numberOfLocations: faker.number.int({ min: 6, max: 25 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Growth-stage company — founded after 2015",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({ min: 1985, max: 1995 }),
      numberOfLocations: faker.number.int({ min: 300, max: 499 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Established retailer — hundreds of locations",
  },
  {
    brand: {
      brandName: faker.company.name(),
      yearFounded: faker.number.int({ min: 2000, max: 2005 }),
      numberOfLocations: faker.number.int({ min: 100, max: 199 }),
      headquarters: faker.location.city(),
    },
    caseDescription: "Turn-of-century brand — balanced profile",
  },
];

function writeSeedCasesExcel(cases: SeedCase[]): void {
  const rows = [
    ["Brand", "Case", "yearFounded", "numberOfLocations", "headquarters"],
    ...cases.map(({ brand, caseDescription }) => [
      brand.brandName,
      caseDescription,
      brand.yearFounded,
      brand.numberOfLocations,
      brand.headquarters,
    ]),
  ];

  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, sheet, "Seed Cases");

  const outPath = path.resolve(process.cwd(), "seed-cases.xlsx");
  XLSX.writeFile(workbook, outPath);
  console.log(`Wrote seed documentation to ${outPath}`);
}

async function seedBrands(): Promise<void> {
  await connectDB();

  const created = [];
  for (const { brand } of seedCases) {
    const doc = await Brand.create(brand);
    created.push(doc);
    console.log(`  Created: ${brand.brandName} (${doc._id})`);
  }

  writeSeedCasesExcel(seedCases);
  console.log(`Seeded ${created.length} new brand documents.`);

  await disconnectDB();
}

seedBrands().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
