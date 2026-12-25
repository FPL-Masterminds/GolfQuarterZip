import Link from "next/link";

const LINKS = [
  { href: "/admin/acquisition/", label: "Overview" },
  { href: "/admin/acquisition/discovery/", label: "Discovery" },
  { href: "/admin/acquisition/review/", label: "Review queue" },
  { href: "/admin/acquisition/history/", label: "Import history" },
  { href: "/admin/acquisition/sources/", label: "Feed sources" },
] as const;

export function AcquisitionNav({ current }: { current: string }) {
  return (
    <div className="flex flex-wrap gap-3 text-sm">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={current === link.href ? "font-semibold text-navy-950" : "text-slate-600 hover:text-navy-950"}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
