/**
 * Keeps a customer's latest assessment in their browser so it is still there
 * when they come back. Nothing is sent to the DEBS servers.
 *
 * Entries are stored per signed-in user, so another person using the same
 * browser does not see them.
 */
import type { ParsedWorkbook } from "./engine/types";
import { findProduct } from "./products";

const PREFIX = "debs:health-check:v1";

export interface StoredAssessment {
  version: 1;
  productId: string;
  fileName: string;
  /** ISO date and time of the upload. */
  uploadedAt: string;
  workbook: ParsedWorkbook;
}

/** Used only when the browser's storage is unavailable; lasts until the page is closed. */
const memory = new Map<string, StoredAssessment>();

/** The signed-in user's id, read from the access token the app already keeps. */
function ownerId(): string | null {
  try {
    const token = localStorage.getItem("accessToken");
    const payload = token?.split(".")[1];
    if (!payload) return null;
    const json = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as { userId?: unknown };
    return typeof json.userId === "string" && json.userId ? json.userId : null;
  } catch {
    return null;
  }
}

function keyFor(productId: string): string | null {
  const owner = ownerId();
  return owner ? `${PREFIX}:${owner}:${productId}` : null;
}

function isStored(
  value: unknown,
  productId: string,
): value is StoredAssessment {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Partial<StoredAssessment>;
  return (
    v.version === 1 &&
    v.productId === productId &&
    typeof v.fileName === "string" &&
    typeof v.uploadedAt === "string" &&
    typeof v.workbook === "object" &&
    v.workbook !== null &&
    v.workbook.edition === findProduct(productId)?.edition &&
    typeof v.workbook.prior === "object" &&
    typeof v.workbook.current === "object"
  );
}

export function loadAssessment(productId: string): StoredAssessment | null {
  const key = keyFor(productId);
  if (key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isStored(parsed, productId)) return parsed;
      }
    } catch {
      // Fall through to the in-memory copy.
    }
  }
  return memory.get(key ?? productId) ?? null;
}

export function saveAssessment(
  productId: string,
  fileName: string,
  workbook: ParsedWorkbook,
): StoredAssessment {
  const stored: StoredAssessment = {
    version: 1,
    productId,
    fileName,
    uploadedAt: new Date().toISOString(),
    workbook,
  };
  const key = keyFor(productId);
  const memoryKey = key ?? productId;
  if (key) {
    try {
      localStorage.setItem(key, JSON.stringify(stored));
      memory.delete(memoryKey);
      return stored;
    } catch {
      // Storage is full or blocked. Fall back to keeping it for this visit only.
    }
  }
  memory.set(memoryKey, stored);
  return stored;
}

export function removeAssessment(productId: string): void {
  const key = keyFor(productId);
  memory.delete(key ?? productId);
  if (key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Nothing to do.
    }
  }
}
