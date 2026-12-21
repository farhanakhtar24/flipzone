type SearchParams = { [key: string]: string | string[] | undefined };

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const positiveNumber = (value: string | string[] | undefined) => {
  const n = Number(first(value));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/** "[min,max]" → a valid ascending range, or undefined for anything else. */
export const parsePriceRange = (
  value: string | null | undefined,
): [number, number] | undefined => {
  if (!value) return undefined;
  const parts = value.replace(/[[\]]/g, "").split(",");
  if (parts.length !== 2 || parts.some((p) => p.trim() === "")) {
    return undefined;
  }
  const [a, b] = parts.map((p) => Math.trunc(Number(p)));
  // Upper bound keeps the value inside the database's integer column
  if (![a, b].every((n) => Number.isFinite(n) && n >= 0 && n <= 1_000_000)) {
    return undefined;
  }
  return a <= b ? [a, b] : [b, a];
};

/** Turns URL params, which anyone can edit, into safe catalog filters. */
export const parseProductFilters = (params: SearchParams) => ({
  search: first(params.search)?.trim() || undefined,
  priceRange: parsePriceRange(first(params.priceRange)),
  rating: positiveNumber(params.rating),
  discountPercentage: positiveNumber(params.discountPercentage),
  brand: first(params.brand),
  category: first(params.category),
  sortBy: first(params.sortBy),
  inStock: first(params.inStock),
  page: Math.max(1, Math.floor(positiveNumber(params.page) ?? 1)),
});
