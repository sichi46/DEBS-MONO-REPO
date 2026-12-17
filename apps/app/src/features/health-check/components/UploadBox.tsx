import { useRef, useState, type DragEvent } from "react";
import { Link } from "react-router-dom";
import { FileSpreadsheet, Loader2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { productForEdition, type Product } from "../products";
import type { UploadState } from "../useWorkbookUpload";
import { EDITION_NAMES } from "../workbook/parse";
import { Notice } from "./parts";

const ACCEPT =
  ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Shows what went wrong with an upload, in the customer's terms. */
export function UploadError({ state }: { state: UploadState }) {
  const error = state.error;
  if (state.status !== "error" || !error) return null;
  const other =
    error.code === "wrong-edition" && error.edition
      ? productForEdition(error.edition)
      : null;
  return (
    <Notice tone="danger" title="We could not use this file" role="alert">
      <p>{error.message}</p>
      {error.details.length > 0 && (
        <ul className="list-disc space-y-0.5 pl-5">
          {error.details.slice(0, 8).map((line) => (
            <li key={line}>{line}</li>
          ))}
          {error.details.length > 8 && (
            <li>and {error.details.length - 8} more.</li>
          )}
        </ul>
      )}
      {other && error.edition && (
        <p>
          <Link
            to={`/dashboard/browse/${other.id}`}
            className="font-semibold text-primary underline underline-offset-2"
          >
            Go to the {EDITION_NAMES[error.edition]}
          </Link>{" "}
          to upload it there.
        </p>
      )}
    </Notice>
  );
}

/** Drag-and-drop area with a file button. Only .xlsx files are accepted. */
export function UploadBox({
  product,
  state,
  onFile,
}: {
  product: Product;
  state: UploadState;
  onFile: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const reading = state.status === "reading";

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && !reading) onFile(file);
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl border border-dashed px-5 py-7 text-center transition-colors",
          dragging
            ? "border-primary bg-primary-tint"
            : "border-input bg-background",
        )}
      >
        <FileSpreadsheet
          className="h-8 w-8 text-muted-foreground"
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-semibold text-foreground">
            Drop your completed workbook here
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            The {product.editionName} file, saved as .xlsx
          </p>
        </div>
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          aria-label={`Upload your completed ${product.editionName} workbook`}
          data-testid="workbook-file-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Clear the field so choosing the same file again still triggers a read.
            event.target.value = "";
            if (file) onFile(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          {reading ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Reading your workbook
            </>
          ) : (
            <>
              <Upload aria-hidden="true" />
              Choose file
            </>
          )}
        </Button>
      </div>
      <UploadError state={state} />
    </div>
  );
}
