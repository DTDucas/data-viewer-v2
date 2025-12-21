export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonObject
  | JsonArray;
export type JsonObject = { [key: string]: JsonValue };
export type JsonArray = JsonValue[];
export interface JsonSchema {
  type: string;
  properties?: { [key: string]: JsonSchema };
  items?: JsonSchema;
  required?: string[];
  description?: string;
}
export interface JsonMetadata {
  size: number;
  sizeFormatted: string;
  depth: number;
  keyCount: number;
  typeDistribution: { [key: string]: number };
}
/**
 * Safely parse JSON string with error handling
 */
export function parseJSON(jsonString: string): {
  data: unknown;
  error?: string;
} {
  try {
    const data = JSON.parse(jsonString);
    return { data };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : 'Invalid JSON',
    };
  }
}
/**
 * Beautify JSON with proper formatting
 */
export function beautifyJSON(data: unknown, indent: number = 2): string {
  try {
    return JSON.stringify(data, null, indent);
  } catch (error) {
    throw new Error(
      'Failed to beautify JSON: ' +
        (error instanceof Error ? error.message : 'Unknown error')
    );
  }
}
/**
 * Calculate JSON size in bytes
 */
export function calculateSize(data: unknown): number {
  try {
    const jsonString = JSON.stringify(data);
    return new Blob([jsonString]).size;
  } catch {
    return 0;
  }
}
/**
 * Calculate maximum nesting depth
 */
export function getDepth(data: unknown, currentDepth: number = 0): number {
  if (typeof data !== 'object' || data === null) {
    return currentDepth;
  }
  const values = Array.isArray(data) ? data : Object.values(data);
  if (values.length === 0) {
    return currentDepth + 1;
  }
  const depths = values.map((value) => getDepth(value, currentDepth + 1));
  return Math.max(...depths);
}
/**
 * Count total number of keys in object
 */
export function countKeys(data: unknown): number {
  if (typeof data !== 'object' || data === null) {
    return 0;
  }
  let count = 0;
  const values = Array.isArray(data) ? data : Object.values(data);
  const keys = Array.isArray(data) ? [] : Object.keys(data);
  count += keys.length;
  values.forEach((value) => {
    count += countKeys(value);
  });
  return count;
}
/**
 * Get type distribution across all values
 */
export function getTypeDistribution(data: unknown): { [key: string]: number } {
  const distribution: { [key: string]: number } = {
    object: 0,
    array: 0,
    string: 0,
    number: 0,
    boolean: 0,
    null: 0,
  };
  function traverse(value: unknown) {
    if (value === null) {
      distribution.null++;
    } else if (Array.isArray(value)) {
      distribution.array++;
      value.forEach(traverse);
    } else if (typeof value === 'object') {
      distribution.object++;
      Object.values(value).forEach(traverse);
    } else {
      distribution[typeof value]++;
    }
  }
  traverse(data);
  return distribution;
}
/**
 * Analyze JSON and extract metadata
 */
export function analyzeJSON(data: unknown): JsonMetadata {
  const size = calculateSize(data);
  return {
    size,
    sizeFormatted: formatBytes(size),
    depth: getDepth(data),
    keyCount: countKeys(data),
    typeDistribution: getTypeDistribution(data),
  };
}
/**
 * Extract schema from JSON data
 */
export function analyzeSchema(data: unknown): JsonSchema {
  if (data === null) {
    return { type: 'null' };
  }
  if (Array.isArray(data)) {
    const itemSchema =
      data.length > 0 ? analyzeSchema(data[0]) : { type: 'any' };
    return {
      type: 'array',
      items: itemSchema,
    };
  }
  if (typeof data === 'object') {
    const properties: { [key: string]: JsonSchema } = {};
    Object.entries(data).forEach(([key, value]) => {
      properties[key] = analyzeSchema(value);
    });
    return {
      type: 'object',
      properties,
      required: Object.keys(data),
    };
  }
  return { type: typeof data };
}
/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
/**
 * Get the type of a JSON value
 */
export function getJsonType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}
/**
 * Recursively search/filter JSON data
 */
export function searchJson(data: unknown, query: string): unknown {
  if (!query) return data;
  const lowerQuery = query.toLowerCase();
  if (typeof data !== 'object' || data === null) {
    const stringVal = String(data).toLowerCase();
    return stringVal.includes(lowerQuery) ? data : undefined;
  }
  if (Array.isArray(data)) {
    const filtered = data
      .map((item) => searchJson(item, query))
      .filter((item) => item !== undefined);
    return filtered.length > 0 ? filtered : undefined;
  }
  const result: any = {};
  let hasMatch = false;
  for (const [key, value] of Object.entries(data)) {
    if (key.toLowerCase().includes(lowerQuery)) {
      result[key] = value;
      hasMatch = true;
      continue;
    }
    const filteredValue = searchJson(value, query);
    if (filteredValue !== undefined) {
      result[key] = filteredValue;
      hasMatch = true;
    }
  }
  return hasMatch ? result : undefined;
}
