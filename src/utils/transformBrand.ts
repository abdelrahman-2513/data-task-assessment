import {
  MIN_NUMBER_OF_LOCATIONS,
  MIN_YEAR_FOUNDED,
  MAX_YEAR_FOUNDED,
} from "../models/Brand";
import { IBrand } from "../models/Brand";

const UNKNOWN_BRAND_NAME = "Unknown Brand";
const UNKNOWN_HEADQUARTERS = "Unknown Headquarters";

/** Legacy / junk keys to remove after in-place transform */
const LEGACY_UNSET_FIELDS = [
  "yearCreated",
  "yearsFounded",
  "hqAddress",
  "brand",
  "name",
  "brandname",
  "foundedYear",
  "locations",
] as const;

export type RawBrandDocument = Record<string, unknown> & {
  _id: unknown;
};

function firstNonEmptyString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function extractNestedBrandName(brand: unknown): string | undefined {
  if (brand && typeof brand === "object" && "name" in brand) {
    return firstNonEmptyString((brand as { name: unknown }).name);
  }
  return undefined;
}

function parseInteger(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.trim());
    if (Number.isFinite(parsed)) {
      return Math.trunc(parsed);
    }
  }
  return undefined;
}

function clampYear(parsed: number): number {
  if (parsed < MIN_YEAR_FOUNDED) {
    return MIN_YEAR_FOUNDED;
  }
  if (parsed > MAX_YEAR_FOUNDED) {
    return MAX_YEAR_FOUNDED;
  }
  return parsed;
}

function resolveYearFounded(raw: RawBrandDocument): number {
  const candidates = [
    raw.yearFounded,
    raw.yearCreated,
    raw.yearsFounded,
    raw.foundedYear,
  ];

  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined) {
      continue;
    }
    const parsed = parseInteger(candidate);
    if (parsed !== undefined) {
      return clampYear(parsed);
    }
  }

  return MIN_YEAR_FOUNDED;
}

function resolveNumberOfLocations(raw: RawBrandDocument): number {
  const candidates = [raw.numberOfLocations, raw.locations];

  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined) {
      continue;
    }
    const parsed = parseInteger(candidate);
    if (parsed !== undefined && parsed >= MIN_NUMBER_OF_LOCATIONS) {
      return parsed;
    }
  }

  return MIN_NUMBER_OF_LOCATIONS;
}

function resolveBrandName(raw: RawBrandDocument): string {
  return (
    firstNonEmptyString(
      raw.brandName,
      extractNestedBrandName(raw.brand),
      raw.name,
      raw.brandname
    ) ?? UNKNOWN_BRAND_NAME
  );
}

function resolveHeadquarters(raw: RawBrandDocument): string {
  return (
    firstNonEmptyString(raw.headquarters, raw.hqAddress) ??
    UNKNOWN_HEADQUARTERS
  );
}

export function transformRawBrand(raw: RawBrandDocument): IBrand {
  return {
    brandName: resolveBrandName(raw),
    yearFounded: resolveYearFounded(raw),
    headquarters: resolveHeadquarters(raw),
    numberOfLocations: resolveNumberOfLocations(raw),
  };
}

export function getLegacyUnsetFields(): Record<string, 1> {
  const unset: Record<string, 1> = {};
  for (const field of LEGACY_UNSET_FIELDS) {
    unset[field] = 1;
  }
  return unset;
}

export function summarizeRawBrand(raw: RawBrandDocument): Record<string, unknown> {
  return {
    brandName: raw.brandName ?? extractNestedBrandName(raw.brand),
    year:
      raw.yearFounded ??
      raw.yearCreated ??
      raw.yearsFounded ??
      raw.foundedYear,
    headquarters: raw.headquarters ?? raw.hqAddress,
    numberOfLocations: raw.numberOfLocations ?? raw.locations,
  };
}
