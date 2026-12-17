import { cn } from "@/lib/utils";

type Tone = "green" | "amber" | "red" | "grey" | "blue";

const TONES: Record<Tone, string> = {
  green: "bg-[#E6F4EA] text-[#1E7B3A] border-[#C8E6D0]",
  amber: "bg-[#FDF3E1] text-[#8A5A12] border-[#F2DDB4]",
  red: "bg-[#FBE9EA] text-[#B4232C] border-[#F3C9CC]",
  grey: "bg-slate-100 text-slate-600 border-slate-200",
  blue: "bg-[#E8F1FA] text-[#00489A] border-[#CFE2F5]",
};

const STATUS_TONE: Record<string, Tone> = {
  active: "green",
  paid: "green",
  approved: "green",
  completed: "green",
  successful: "green",
  success: "green",
  good: "green",
  pending: "amber",
  "under review": "amber",
  under_review: "amber",
  processing: "amber",
  watch: "amber",
  submitted: "blue",
  rejected: "red",
  failed: "red",
  cancelled: "red",
  canceled: "red",
  suspended: "red",
  weak: "red",
  expired: "grey",
  inactive: "grey",
  draft: "grey",
};

function label(status: string): string {
  const s = status.replace(/_/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** One consistent pill for every status in the app. Colour carries meaning only. */
export function StatusBadge({
  status,
  className,
}: {
  status: string | null | undefined;
  className?: string;
}) {
  const value = status ?? "unknown";
  const tone = STATUS_TONE[value.toLowerCase()] ?? "grey";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {label(value)}
    </span>
  );
}
