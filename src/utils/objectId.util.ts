import { Types } from 'mongoose';

/**
 * Converts a string to a MongoDB ObjectId if valid.
 * @param value - The string to convert
 * @returns Types.ObjectId - Returns ObjectId if valid, otherwise null
 */
export function toObjectId(value: string): Types.ObjectId {
  return new Types.ObjectId(value);
}
