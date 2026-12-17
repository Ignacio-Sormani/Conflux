// A label and its value inside a detail card; a group of them goes in a <dl>.
export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 py-2 sm:grid-cols-[10rem_1fr]">
      <dt className="text-sm text-neutral-500">{label}</dt>
      <dd className="text-sm font-medium whitespace-pre-line text-neutral-900">{children}</dd>
    </div>
  );
}

// A table inside a detail card: the headers on the left, unless a cell says otherwise
// with an important alignment ("!text-center", "!text-right").
export const DETAIL_TABLE =
  "w-full text-sm [&_td]:px-3 [&_td]:py-2.5 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-medium [&_th]:text-neutral-500";
