/**
 * Immutable JSON path helpers for the HTML template editor.
 *
 * Canonical path syntax:
 *   - Object keys:    "couple.groom", "audio.songVolume"
 *   - Array indexes:  "events[0].venue", "events[2].schedule[1].time"
 *   - Dot-numeric segments ("events.0.venue") are rejected on purpose so a
 *     numeric key can never be confused with an array index.
 *
 * All set operations are structurally shared: the input value is never
 * mutated; along the path, containers are shallow-copied and everything
 * outside the path keeps its original reference.
 *
 * Invalid paths never throw from `getJsonPath` (they return `undefined`);
 * `setJsonPath` throws `JsonPathError` so programming mistakes in schema
 * paths surface immediately instead of silently writing to the wrong place.
 */

export type JsonPrimitive = string | number | boolean | null;

export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];

export type JsonObject = { [key: string]: JsonValue };

/** A single parsed path element: an object key or an array index. */
export type PathSegment = string | number;

/** Thrown by `setJsonPath` when a path is malformed or cannot be traversed. */
export class JsonPathError extends Error {
  readonly path: string;

  constructor(message: string, path: string) {
    super(message);
    this.name = "JsonPathError";
    this.path = path;
  }
}

const IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const INDEX_RE = /^\d+$/;

/**
 * Parses a canonical path into segments.
 * Returns `null` for any malformed path (empty string, empty segment,
 * trailing dot, unclosed bracket, non-numeric bracket index, dot-numeric
 * segment, identifier-looking bracket content).
 */
export function parseJsonPath(path: string): PathSegment[] | null {
  if (typeof path !== "string" || path.length === 0) return null;
  const segments: PathSegment[] = [];
  const parts = path.split(".");
  for (const part of parts) {
    if (part.length === 0) return null; // "..", leading or trailing dot
    let cursor = 0;
    let name = "";
    while (cursor < part.length && part[cursor] !== "[") {
      name += part[cursor];
      cursor += 1;
    }
    if (name.length > 0) {
      if (!IDENTIFIER_RE.test(name)) return null; // rejects bare numbers and symbols
      segments.push(name);
    } else if (part[0] !== "[") {
      return null;
    }
    while (cursor < part.length) {
      if (part[cursor] !== "[") return null;
      const close = part.indexOf("]", cursor);
      if (close === -1) return null; // unclosed bracket
      const rawIndex = part.slice(cursor + 1, close);
      if (!INDEX_RE.test(rawIndex)) return null; // non-numeric or empty index
      segments.push(Number(rawIndex));
      cursor = close + 1;
    }
  }
  return segments.length > 0 ? segments : null;
}

/** Convenience predicate: is `path` well-formed? */
export function isValidJsonPath(path: string): boolean {
  return parseJsonPath(path) !== null;
}

/**
 * Reads the value at `path`.
 * Returns `undefined` when the path is invalid, an intermediate value is
 * missing, or a segment does not match the container's actual shape
 * (object segment over an array, array segment over a non-array).
 * Never throws.
 */
export function getJsonPath(root: JsonValue, path: string): JsonValue | undefined {
  const segments = parseJsonPath(path);
  if (segments === null) return undefined;
  let current: JsonValue = root;
  for (const segment of segments) {
    if (typeof segment === "number") {
      if (!Array.isArray(current)) return undefined;
      if (segment >= current.length) return undefined;
      current = current[segment];
    } else {
      if (current === null || typeof current !== "object" || Array.isArray(current)) {
        return undefined;
      }
      if (!Object.prototype.hasOwnProperty.call(current, segment)) return undefined;
      current = current[segment];
    }
  }
  return current;
}

/**
 * Returns a new value with `value` written at `path`.
 *
 * Rules:
 *  - The input is never mutated; containers along the path are copied.
 *  - The leaf may be created or replaced (that is how optional fields such
 *    as `events[1].dress` come into existence).
 *  - Intermediate containers must already exist; the helper never invents
 *    objects on the way down.
 *  - Array indexes must be within `0..length` (append at `length` is
 *    allowed; holes are not).
 *
 * @throws {JsonPathError} on a malformed path or an impossible traversal.
 */
export function setJsonPath<T extends JsonValue>(root: T, path: string, value: JsonValue): T {
  const segments = parseJsonPath(path);
  if (segments === null) {
    throw new JsonPathError(`Invalid JSON path: "${path}"`, path);
  }
  return setAt(root, segments, 0, value, path) as T;
}

function setAt(
  node: JsonValue,
  segments: PathSegment[],
  depth: number,
  value: JsonValue,
  path: string,
): JsonValue {
  const segment = segments[depth];
  const isLeaf = depth === segments.length - 1;

  if (typeof segment === "number") {
    if (!Array.isArray(node)) {
      throw new JsonPathError(
        `Path "${path}" expects an array at depth ${depth}, found ${describe(node)}`,
        path,
      );
    }
    if (segment > node.length) {
      throw new JsonPathError(
        `Path "${path}" index ${segment} is out of bounds (length ${node.length})`,
        path,
      );
    }
    const copy = node.slice();
    // Index is within bounds (0..length), so copy[segment] always exists;
    // a non-leaf descent is type-checked by the recursive setAt call.
    copy[segment] = isLeaf
      ? value
      : setAt(copy[segment], segments, depth + 1, value, path);
    return copy;
  }

  if (node === null || typeof node !== "object" || Array.isArray(node)) {
    throw new JsonPathError(
      `Path "${path}" expects an object at depth ${depth}, found ${describe(node)}`,
      path,
    );
  }
  const copy: JsonObject = { ...node };
  if (isLeaf) {
    copy[segment] = value;
  } else {
    if (!Object.prototype.hasOwnProperty.call(copy, segment)) {
      throw new JsonPathError(
        `Path "${path}" cannot descend: missing intermediate key "${segment}"`,
        path,
      );
    }
    copy[segment] = setAt(copy[segment], segments, depth + 1, value, path);
  }
  return copy;
}

function describe(value: JsonValue): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
