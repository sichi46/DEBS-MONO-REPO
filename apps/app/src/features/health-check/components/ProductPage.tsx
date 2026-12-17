import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Download, PackageSearch } from "lucide-react";
import toast from "react-hot-toast";

import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/States";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

import { findProduct } from "../products";
import { loadAssessment } from "../storage";
import { useWorkbookUpload } from "../useWorkbookUpload";
import { Panel } from "./parts";
import { UploadBox } from "./UploadBox";

export function BackLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {children}
    </Link>
  );
}

export function ProductNotFound() {
  return (
    <div className="max-w-3xl" data-testid="product-not-found">
      <PageHeader title="Products" />
      <EmptyState
        icon={PackageSearch}
        title="We could not find that product"
        description="It may have been renamed or removed."
        action={
          <Button asChild variant="outline">
            <Link to="/dashboard/browse">See all products</Link>
          </Button>
        }
      />
    </div>
  );
}

function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-4 px-5 py-5">
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-tint text-sm font-semibold text-primary"
        aria-hidden="true"
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <p className="font-semibold text-foreground">{title}</p>
        {children}
      </div>
    </li>
  );
}

/** One product: what it is, the workbook to download, and where to upload it. */
export function ProductPage() {
  const { productId } = useParams();
  const product = findProduct(productId);
  if (!product) return <ProductNotFound />;
  // Keyed so each product gets its own upload state.
  return <ProductDetails key={product.id} productId={product.id} />;
}

function ProductDetails({ productId }: { productId: string }) {
  const product = findProduct(productId)!;
  const navigate = useNavigate();
  const uploader = useWorkbookUpload(product);
  const [stored] = useState(() => loadAssessment(product.id));
  const assessmentPath = `/dashboard/browse/${product.id}/assessment`;

  const onFile = async (file: File) => {
    const result = await uploader.upload(file);
    if (result) {
      toast.success("Your assessment is ready");
      navigate(assessmentPath);
    }
  };

  return (
    <div data-testid="product-page">
      <BackLink to="/dashboard/browse">All products</BackLink>
      <PageHeader
        title={`${product.name}: ${product.editionName}`}
        description={product.audience}
        actions={<StatusBadge status={product.price} />}
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel
          title="How it works"
          description={product.description}
          className="lg:col-span-3"
        >
          <ol className="divide-y divide-border">
            <Step number={1} title="Download the workbook">
              <Button asChild>
                <a href={product.file.url} download={product.file.name}>
                  <Download aria-hidden="true" />
                  Download workbook (.xlsx)
                </a>
              </Button>
            </Step>
            <Step number={2} title="Fill in the yellow cells">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Open it in Excel or another spreadsheet app. Enter your figures
                on the &ldquo;{product.inputsTab}&rdquo; tab, then save the file
                as .xlsx.
              </p>
            </Step>
            <Step number={3} title="Upload it here to get your assessment">
              <UploadBox
                product={product}
                state={uploader}
                onFile={(file) => void onFile(file)}
              />
            </Step>
          </ol>
          <p className="border-t border-border px-5 py-3 text-xs leading-relaxed text-muted-foreground">
            Your file is read on this device. Your figures are not sent to DEBS.
            Your assessment is kept in this browser so you can come back to it.
          </p>
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          {stored && (
            <Panel title="Your last assessment">
              <div className="space-y-3 px-5 py-4">
                <p className="text-sm text-foreground">
                  <span className="break-all font-medium">
                    {stored.fileName}
                  </span>
                  <span className="block text-muted-foreground">
                    Uploaded {formatDate(stored.uploadedAt)}
                  </span>
                </p>
                <Button asChild variant="outline">
                  <Link to={assessmentPath}>View your assessment</Link>
                </Button>
              </div>
            </Panel>
          )}

          <Panel title="What you get">
            <ul className="space-y-2 px-5 py-4">
              {product.highlights.map((line) => (
                <li key={line} className="flex gap-2 text-sm text-foreground">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {line}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Inside the workbook">
            <dl className="divide-y divide-border">
              {product.tabs.map((tab) => (
                <div key={tab.name} className="px-5 py-3">
                  <dt className="text-sm font-semibold text-foreground">
                    {tab.name}
                  </dt>
                  <dd className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {tab.text}
                  </dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}
