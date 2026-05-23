import mongoose, { Document, Model } from "mongoose";
import {
  brandSchema,
  MIN_NUMBER_OF_LOCATIONS,
  MIN_YEAR_FOUNDED,
  MAX_YEAR_FOUNDED,
} from "./brands-schema";

export { MIN_NUMBER_OF_LOCATIONS, MIN_YEAR_FOUNDED, MAX_YEAR_FOUNDED };

export interface IBrand {
  brandName: string;
  yearFounded: number;
  headquarters: string;
  numberOfLocations: number;
}

export interface IBrandDocument extends IBrand, Document {}

export const Brand: Model<IBrandDocument> =
  mongoose.models.Brand ??
  mongoose.model<IBrandDocument>("Brand", brandSchema);
