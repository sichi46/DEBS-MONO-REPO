import { Link } from "react-router-dom";
import { ArrowRight, Check, LineChart, TrendingUp } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

import type { Edition } from "../engine/types";
import { PRODUCTS, type Product } from "../products";
import { loadAssessment } from "../storage";

export const PRODUCT_ICONS: Record<Edition, typeof LineChart> = {
  business: LineChart,
  investor: TrendingUp,
};

function ProductCard({ product }: { product: Product }) {
  const Icon = PRODUCT_ICONS[product.edition];
  const stored = loadAssessment(product.id);
  const path = `/dashboard/browse/${product.id}`;

  return (
    <article
      className="flex flex-col rounded-xl border border-border bg-card"
      data-testid={`product-card-${product.edition}`}
    >
      <div className="flex-1 space-y-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-tint">
            <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <StatusBadge status={product.price} />
        </div>
        <div>
          <p className="text-xs font-semibold text-muted-foreground">
            {product.name}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">
            {product.editionName}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {product.summary}
          </p>
        </div>
        <ul className="space-y-2">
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
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-border px-6 py-4">
        <Button asChild>
          <Link to={path}>
            View product
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        {stored && (
          <Button asChild variant="outline">
            <Link to={`${path}/assessment`}>View your assessment</Link>
          </Button>
        )}
        {stored && (
          <p className="w-full text-xs text-muted-foreground">
            Last uploaded {formatDate(stored.uploadedAt)}
          </p>
        )}
      </div>
    </article>
  );
}

/** The product list: the two Financial Health Check workbooks. */
export function ProductsPage() {
  return (
    <div data-testid="products-page">
      <PageHeader
        title="Products"
        description="Download a workbook, fill it in, then upload it here to get your assessment."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
