export const DEFAULT_SORT = "rating:desc";

export const SORT_OPTIONS = [
  { value: DEFAULT_SORT, label: "Top rated" },
  { value: "createdAt:desc", label: "Newest" },
  { value: "discountPercentage:desc", label: "Biggest discount" },
  { value: "price:asc", label: "Price: low to high" },
  { value: "price:desc", label: "Price: high to low" },
];
