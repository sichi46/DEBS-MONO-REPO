import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FileSpreadsheet, Loader2, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/format";

import { assess } from "../engine/assess";
import { DISCLAIMER, FIGURE_LABELS } from "../engine/content";
import { formatAmount } from "../engine/format";
import type { Assessment, YearKey } from "../engine/types";
import { findProduct, type Product } from "../products";
import { loadAssessment, removeAssessment } from "../storage";
import { useWorkbookUpload } from "../useWorkbookUpload";
import { HealthSection } from "./HealthSection";
import { InvestorSection } from "./InvestorSection";
import { Notice } from "./parts";
import { BackLink, ProductNotFound } from "./ProductPage";
import { TaxSection } from "./TaxSection";
import { UploadError } from "./UploadBox";

const YEAR_NAMES: Record<YearKey, string> = {
  prior: "prior year",
  current: "current year",
};

/** The workbook's balance check, plus a check of typed subtotals (Business Edition). */
function DataChecks({ assessment }: { assessment: Assessment }) {
  const labels = FIGURE_LABELS[assessment.edition];
  const years: YearKey[] = ["prior", "current"];
  const unbalanced = years.filter(
    (y) => assessment.balance[y].state === "check",
  );
  const empty = years.filter((y) => assessment.balance[y].state === "empty");

  return (
    <div className="space-y-3" data-testid="data-checks">
      {unbalanced.length > 0 ? (
        <Notice
          tone="danger"
          title="Your balance sheet does not balance"
          role="alert"
        >
          {unbalanced.map((year) => {
            const check = assessment.balance[year];
            return (
              <p key={year}>
                In the {YEAR_NAMES[year]}, &ldquo;{labels.totalAssets}&rdquo; is{" "}
                {formatAmount(check.totalAssets)} but &ldquo;
                {labels.totalLiabilitiesAndEquity}&rdquo; is{" "}
                {formatAmount(check.totalLiabilitiesAndEquity)}, a difference of{" "}
                {formatAmount(Math.abs(check.difference))}.
              </p>
            );
          })}
          <p>
            The results below may be wrong. Check the figures in your workbook,
            then upload it again.
            {assessment.edition === "investor" &&
              " If you are not sure of the owner's stake, the Simple Input tab shows an estimate you can use in its last row."}
          </p>
        </Notice>
      ) : (
        empty.length === 0 && (
          <Notice tone="success" title="Data check passed">
            <p>Your balance sheet balances for both years.</p>
          </Notice>
        )
      )}

      {empty.includes("prior") && !empty.includes("current") && (
        <Notice tone="info" title="Only the current year has figures">
          <p>
            Fill in the prior year as well to see trends and growth, then upload
            the workbook again.
          </p>
        </Notice>
      )}
      {empty.includes("current") && !empty.includes("prior") && (
        <Notice tone="warning" title="The current year has no figures">
          <p>
            Most results use the current year. Fill it in, then upload the
            workbook again.
          </p>
        </Notice>
      )}

      {assessment.totalMismatches.length > 0 && (
        <Notice
          tone="warning"
          title="Some totals do not match the lines above them"
        >
          <p>
            In this workbook you type the totals yourself, and the ratios use
            them. Check these on the Inputs tab:
          </p>
          <ul className="list-disc space-y-0.5 pl-5">
            {assessment.totalMismatches.map((m) => (
              <li key={`${m.year}-${m.key}`}>
                {labels[m.key]}, {YEAR_NAMES[m.year]}: you entered{" "}
                {formatAmount(m.entered)}, but the line items give{" "}
                {formatAmount(m.expected)}.
              </li>
            ))}
          </ul>
        </Notice>
      )}
    </div>
  );
}

function NoAssessment({ product }: { product: Product }) {
  const productPath = `/dashboard/browse/${product.id}`;
  return (
    <div className="max-w-3xl" data-testid="no-assessment">
      <BackLink to={productPath}>
        {product.name}: {product.editionName}
      </BackLink>
      <PageHeader title="Your assessment" />
      <EmptyState
        icon={FileSpreadsheet}
        title="No assessment yet"
        description={`Download the ${product.editionName} workbook, fill it in and upload it to see your assessment here.`}
        action={
          <Button asChild>
            <Link to={productPath}>Go to the product</Link>
          </Button>
        }
      />
    </div>
  );
}

/** Keeps very long file names from stretching the page header. */
function shortName(fileName: string): string {
  return fileName.length > 48 ? `${fileName.slice(0, 45)}...` : fileName;
}

/** The on-screen result of an uploaded workbook. */
export function AssessmentPage() {
  const { productId } = useParams();
  const product = findProduct(productId);
  if (!product) return <ProductNotFound />;
  return <AssessmentView key={product.id} product={product} />;
}

function AssessmentView({ product }: { product: Product }) {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const uploader = useWorkbookUpload(product);
  const [stored, setStored] = useState(() => loadAssessment(product.id));
  const [confirmRemove, setConfirmRemove] = useState(false);
  const assessment = useMemo(
    () => (stored ? assess(stored.workbook) : null),
    [stored],
  );

  if (!stored || !assessment) return <NoAssessment product={product} />;

  const productPath = `/dashboard/browse/${product.id}`;
  const reading = uploader.status === "reading";

  const onFile = async (file: File) => {
    const result = await uploader.upload(file);
    if (result) {
      setStored(result);
      toast.success("Your assessment has been updated");
    }
  };

  const onRemove = () => {
    removeAssessment(product.id);
    toast.success("Assessment removed from this device");
    navigate(productPath);
  };

  return (
    <div data-testid="assessment-page">
      <BackLink to={productPath}>
        {product.name}: {product.editionName}
      </BackLink>
      <PageHeader
        title="Your assessment"
        description={`From ${shortName(stored.fileName)}, uploaded ${formatDate(stored.uploadedAt)}. Amounts are in the currency you used in the workbook.`}
        actions={
          <>
            <input
              ref={input}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="sr-only"
              aria-label={`Upload a new ${product.editionName} workbook`}
              data-testid="workbook-file-input"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void onFile(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={reading}
              onClick={() => input.current?.click()}
            >
              {reading ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Upload aria-hidden="true" />
              )}
              Upload a new file
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setConfirmRemove(true)}
            >
              <Trash2 aria-hidden="true" />
              Remove
            </Button>
          </>
        }
      />

      <div className="space-y-6">
        <UploadError state={uploader} />
        <DataChecks assessment={assessment} />

        {assessment.investor && assessment.tax ? (
          <Tabs defaultValue="health" className="gap-6">
            <TabsList className="w-full sm:w-fit">
              <TabsTrigger value="health" className="px-4">
                Health check
              </TabsTrigger>
              <TabsTrigger value="investor" className="px-4">
                Investor view
              </TabsTrigger>
              <TabsTrigger value="tax" className="px-4">
                Tax view
              </TabsTrigger>
            </TabsList>
            <TabsContent value="health">
              <HealthSection assessment={assessment} />
            </TabsContent>
            <TabsContent value="investor">
              <InvestorSection investor={assessment.investor} />
            </TabsContent>
            <TabsContent value="tax">
              <TaxSection tax={assessment.tax} />
            </TabsContent>
          </Tabs>
        ) : (
          <HealthSection assessment={assessment} />
        )}

        <p className="text-xs leading-relaxed text-muted-foreground">
          {DISCLAIMER}
        </p>
      </div>

      <AlertDialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this assessment?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed from this device. Your workbook file is not
              affected, and you can upload it again at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onRemove}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
