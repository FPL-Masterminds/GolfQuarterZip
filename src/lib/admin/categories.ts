export const ADMIN_CATEGORIES = [
  { id: "mens", label: "Men's quarter zips" },
  { id: "womens", label: "Women's quarter zips" },
  { id: "pullovers", label: "Golf pullovers" },
  { id: "midlayers", label: "Midlayers" },
  { id: "lightweight", label: "Lightweight golf layers" },
  { id: "winter", label: "Winter golf clothing" },
  { id: "premium", label: "Premium golf apparel" },
  { id: "affordable", label: "Budget golf apparel" },
  { id: "junior", label: "Junior golf layers" },
] as const;

export const PUBLICATION_STATUSES = [
  "candidate",
  "researching",
  "verified",
  "ready",
  "published",
  "discontinued",
  "rejected",
] as const;

export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export function isPublicationStatus(value: string): value is PublicationStatus {
  return (PUBLICATION_STATUSES as readonly string[]).includes(value);
}

export function categoryLabel(id: string): string {
  return ADMIN_CATEGORIES.find((category) => category.id === id)?.label ?? id;
}
