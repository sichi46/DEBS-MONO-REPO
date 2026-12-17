import type { Edition } from "../engine/types";

export type WorkbookErrorCode =
  | "too-large"
  | "not-xlsx"
  | "unsupported-browser"
  | "wrong-template"
  | "wrong-edition"
  | "layout-changed"
  | "bad-cells"
  | "empty";

/** A problem with an uploaded workbook, with a message that is safe to show the customer. */
export class WorkbookError extends Error {
  code: WorkbookErrorCode;
  /** Extra lines to list under the message (for example the cells to fix). */
  details: string[];
  /** For "wrong-edition": the edition the file actually is. */
  edition?: Edition;

  constructor(
    code: WorkbookErrorCode,
    message: string,
    options: { details?: string[]; edition?: Edition } = {},
  ) {
    super(message);
    this.name = "WorkbookError";
    this.code = code;
    this.details = options.details ?? [];
    this.edition = options.edition;
  }
}
