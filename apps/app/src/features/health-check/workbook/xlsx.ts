/**
 * Reads cell values out of an .xlsx file. Only what the health check needs:
 * sheet names and, per sheet, the stored value of each cell.
 */
import { WorkbookError } from "./errors";
import { openZip } from "./zip";

export type Cell =
  | { kind: "number"; value: number }
  | { kind: "text"; value: string }
  /** A formula (or anything else) with no usable stored value. */
  | { kind: "other" };

export type Sheet = Map<string, Cell>;

export interface Workbook {
  sheetNames: string[];
  /** Returns the sheet's cells keyed by reference, for example "C6". */
  sheet(name: string): Promise<Sheet | null>;
}

function parseXml(text: string): Document {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.getElementsByTagName("parsererror").length > 0) {
    throw new WorkbookError(
      "not-xlsx",
      "We could not read this file. It may be damaged. Open it in Excel, save it again as .xlsx and try once more.",
    );
  }
  return doc;
}

function elements(parent: Document | Element, localName: string): Element[] {
  return Array.from(parent.getElementsByTagNameNS("*", localName));
}

function childElements(parent: Element, localName: string): Element[] {
  return Array.from(parent.children).filter((c) => c.localName === localName);
}

/** Text of a string item: plain <t>, or rich text runs <r><t>. Skips phonetic hints. */
function stringItemText(item: Element): string {
  let text = "";
  for (const child of Array.from(item.children)) {
    if (child.localName === "t") text += child.textContent ?? "";
    else if (child.localName === "r") {
      for (const t of childElements(child, "t")) text += t.textContent ?? "";
    }
  }
  return text;
}

function columnLetters(index: number): string {
  let letters = "";
  let n = index;
  while (n > 0) {
    const remainder = (n - 1) % 26;
    letters = String.fromCharCode(65 + remainder) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function readSheet(doc: Document, sharedStrings: string[]): Sheet {
  const cells: Sheet = new Map();
  let rowNumber = 0;
  for (const row of elements(doc, "row")) {
    const r = Number(row.getAttribute("r"));
    rowNumber = Number.isInteger(r) && r > 0 ? r : rowNumber + 1;
    let columnNumber = 0;
    for (const c of childElements(row, "c")) {
      columnNumber += 1;
      // Most files give each cell its reference; fall back to position.
      const ref =
        c.getAttribute("r") ?? `${columnLetters(columnNumber)}${rowNumber}`;
      const match = /^([A-Z]+)\d+$/.exec(ref);
      if (match) {
        columnNumber = match[1]
          .split("")
          .reduce((sum, ch) => sum * 26 + (ch.charCodeAt(0) - 64), 0);
      }

      const type = c.getAttribute("t") ?? "n";
      const v = childElements(c, "v")[0]?.textContent ?? null;

      if (type === "inlineStr") {
        const is = childElements(c, "is")[0];
        cells.set(ref, { kind: "text", value: is ? stringItemText(is) : "" });
      } else if (type === "s") {
        const text = v === null ? "" : (sharedStrings[Number(v)] ?? "");
        cells.set(ref, { kind: "text", value: text });
      } else if (type === "str") {
        cells.set(ref, { kind: "text", value: v ?? "" });
      } else if (type === "n") {
        if (v === null || v.trim() === "") {
          // Empty styled cell, or a formula saved without its result.
          if (childElements(c, "f").length > 0)
            cells.set(ref, { kind: "other" });
        } else {
          const value = Number(v);
          cells.set(
            ref,
            Number.isFinite(value)
              ? { kind: "number", value }
              : { kind: "other" },
          );
        }
      } else {
        // Booleans, errors and dates are never valid in the cells we read.
        cells.set(ref, { kind: "other" });
      }
    }
  }
  return cells;
}

export async function readWorkbook(bytes: Uint8Array): Promise<Workbook> {
  const zip = openZip(bytes);
  if (!zip.has("xl/workbook.xml") || !zip.has("xl/_rels/workbook.xml.rels")) {
    throw new WorkbookError(
      "not-xlsx",
      "We could not open this file. Upload the workbook saved as an Excel file (.xlsx).",
    );
  }

  // Relationship id -> file inside the ZIP.
  const targets = new Map<string, string>();
  const rels = parseXml(await zip.text("xl/_rels/workbook.xml.rels"));
  for (const rel of elements(rels, "Relationship")) {
    const id = rel.getAttribute("Id");
    const target = rel.getAttribute("Target");
    if (!id || !target) continue;
    targets.set(id, target.startsWith("/") ? target.slice(1) : `xl/${target}`);
  }

  // Sheet name -> file inside the ZIP.
  const sheetFiles = new Map<string, string>();
  const workbook = parseXml(await zip.text("xl/workbook.xml"));
  for (const sheet of elements(workbook, "sheet")) {
    const name = sheet.getAttribute("name");
    // The relationship id is the namespaced "id" attribute (usually r:id).
    const relId = Array.from(sheet.attributes).find(
      (a) => a.localName === "id" && a.name !== "id",
    )?.value;
    const file = relId ? targets.get(relId) : undefined;
    if (name && file) sheetFiles.set(name, file);
  }

  let sharedStrings: string[] | null = null;
  async function loadSharedStrings(): Promise<string[]> {
    if (sharedStrings) return sharedStrings;
    sharedStrings = [];
    if (zip.has("xl/sharedStrings.xml")) {
      const doc = parseXml(await zip.text("xl/sharedStrings.xml"));
      const root = doc.documentElement;
      for (const si of childElements(root, "si")) {
        sharedStrings.push(stringItemText(si));
      }
    }
    return sharedStrings;
  }

  const cache = new Map<string, Sheet>();
  return {
    sheetNames: Array.from(sheetFiles.keys()),
    async sheet(name) {
      const cached = cache.get(name);
      if (cached) return cached;
      const file = sheetFiles.get(name);
      if (!file || !zip.has(file)) return null;
      const strings = await loadSharedStrings();
      const cells = readSheet(parseXml(await zip.text(file)), strings);
      cache.set(name, cells);
      return cells;
    },
  };
}
