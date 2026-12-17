/**
 * A small, read-only ZIP reader for .xlsx files.
 *
 * An .xlsx file is a ZIP of XML files. We only need a handful of them, so
 * this reads the ZIP's table of contents and unpacks the requested entries
 * with the browser's built-in DecompressionStream. No third-party library,
 * and the file never leaves the customer's device.
 */
import { WorkbookError } from "./errors";

/** Largest single unpacked file we accept. Real workbooks here are well under 1 MB. */
const MAX_ENTRY_BYTES = 10 * 1024 * 1024;

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;

interface ZipEntry {
  name: string;
  method: number;
  compressedSize: number;
  size: number;
  localHeaderOffset: number;
}

function notXlsx(): WorkbookError {
  return new WorkbookError(
    "not-xlsx",
    "We could not open this file. Upload the workbook saved as an Excel file (.xlsx). Password-protected files and older .xls files cannot be read.",
  );
}

function readEntries(bytes: Uint8Array): Map<string, ZipEntry> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // The "end of central directory" record sits at the end of the file,
  // followed only by an optional comment of up to 65,535 bytes.
  let eocd = -1;
  const earliest = Math.max(0, bytes.length - 22 - 0xffff);
  for (let i = bytes.length - 22; i >= earliest; i--) {
    if (view.getUint32(i, true) === EOCD_SIGNATURE) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw notXlsx();

  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder("utf-8");
  const entries = new Map<string, ZipEntry>();

  for (let i = 0; i < count; i++) {
    if (
      offset + 46 > bytes.length ||
      view.getUint32(offset, true) !== CENTRAL_SIGNATURE
    ) {
      throw notXlsx();
    }
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const size = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(
      bytes.subarray(offset + 46, offset + 46 + nameLength),
    );
    entries.set(name, {
      name,
      method,
      compressedSize,
      size,
      localHeaderOffset,
    });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

async function inflate(data: Uint8Array, limit: number): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new WorkbookError(
      "unsupported-browser",
      "This browser is too old to read the workbook. Update your browser, or open DEBS in a recent version of Chrome, Edge, Firefox or Safari.",
    );
  }
  const source = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(data);
      controller.close();
    },
  });
  const stream = source.pipeThrough(
    new DecompressionStream("deflate-raw") as unknown as TransformStream<
      Uint8Array,
      Uint8Array
    >,
  );
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    // Stop early if the file unpacks to far more than it claims.
    if (total > limit) {
      await reader.cancel();
      throw notXlsx();
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let position = 0;
  for (const chunk of chunks) {
    out.set(chunk, position);
    position += chunk.length;
  }
  return out;
}

export interface ZipReader {
  has(name: string): boolean;
  /** Unpack one file as text. Throws if it is not in the archive. */
  text(name: string): Promise<string>;
}

export function openZip(bytes: Uint8Array): ZipReader {
  // Every ZIP starts with "PK". Old .xls and password-protected files do not.
  if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw notXlsx();
  }
  const entries = readEntries(bytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  return {
    has: (name) => entries.has(name),
    async text(name) {
      const entry = entries.get(name);
      if (!entry) throw notXlsx();
      if (
        entry.size > MAX_ENTRY_BYTES ||
        entry.size === 0xffffffff ||
        entry.compressedSize === 0xffffffff
      ) {
        throw notXlsx();
      }
      const local = entry.localHeaderOffset;
      if (
        local + 30 > bytes.length ||
        view.getUint32(local, true) !== LOCAL_SIGNATURE
      ) {
        throw notXlsx();
      }
      const start =
        local +
        30 +
        view.getUint16(local + 26, true) +
        view.getUint16(local + 28, true);
      const end = start + entry.compressedSize;
      if (end > bytes.length) throw notXlsx();
      const data = bytes.subarray(start, end);

      let unpacked: Uint8Array;
      if (entry.method === 0) unpacked = data;
      else if (entry.method === 8) {
        try {
          unpacked = await inflate(data, MAX_ENTRY_BYTES);
        } catch (error) {
          if (error instanceof WorkbookError) throw error;
          throw notXlsx();
        }
      } else throw notXlsx();
      return new TextDecoder("utf-8").decode(unpacked);
    },
  };
}
