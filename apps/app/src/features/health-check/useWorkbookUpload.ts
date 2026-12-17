import { useCallback, useState } from "react";

import type { Product } from "./products";
import { saveAssessment, type StoredAssessment } from "./storage";
import { WorkbookError } from "./workbook/errors";
import { parseWorkbookFile } from "./workbook/parse";

export interface UploadState {
  status: "idle" | "reading" | "error";
  error: WorkbookError | null;
}

/** Reads a chosen workbook in the browser and stores the result for this customer. */
export function useWorkbookUpload(product: Product) {
  const [state, setState] = useState<UploadState>({
    status: "idle",
    error: null,
  });

  const upload = useCallback(
    async (file: File): Promise<StoredAssessment | null> => {
      setState({ status: "reading", error: null });
      try {
        const workbook = await parseWorkbookFile(file, product.edition);
        const stored = saveAssessment(product.id, file.name, workbook);
        setState({ status: "idle", error: null });
        return stored;
      } catch (error) {
        setState({
          status: "error",
          error:
            error instanceof WorkbookError
              ? error
              : new WorkbookError(
                  "not-xlsx",
                  "Something went wrong while reading this file. Check that it is the workbook you downloaded from this page and try again.",
                ),
        });
        return null;
      }
    },
    [product],
  );

  const reset = useCallback(
    () => setState({ status: "idle", error: null }),
    [],
  );

  return { ...state, upload, reset };
}
