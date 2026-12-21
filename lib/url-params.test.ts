import { describe, expect, it } from "vitest";
import { safeCallbackUrl, signInUrl } from "./callback-url";
import { parsePriceRange, parseProductFilters } from "./product-filters";

describe("safeCallbackUrl", () => {
  it("keeps same-site paths and their query", () => {
    expect(safeCallbackUrl("/products?category=laptops")).toBe(
      "/products?category=laptops",
    );
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "javascript:alert(1)",
    "/auth?callbackUrl=/auth",
    undefined,
    ["/cart"],
  ])("falls back to home for %j", (value) => {
    expect(safeCallbackUrl(value)).toBe("/");
  });

  it("encodes the return path", () => {
    expect(signInUrl("/products?a=1&b=2")).toBe(
      "/auth?callbackUrl=%2Fproducts%3Fa%3D1%26b%3D2",
    );
  });
});

describe("parsePriceRange", () => {
  it("parses and orders a range", () => {
    expect(parsePriceRange("[25,100]")).toEqual([25, 100]);
    expect(parsePriceRange("100,25")).toEqual([25, 100]);
  });

  it.each(["", "abc", "[1]", "[,]", "[a,b]", "[-5,10]", "[0,1e99]"])(
    "ignores %j",
    (value) => expect(parsePriceRange(value)).toBeUndefined(),
  );
});

describe("parseProductFilters", () => {
  it("drops junk instead of passing it to the database", () => {
    const filters = parseProductFilters({
      page: "-3",
      rating: "abc",
      priceRange: "[x,y]",
      search: ["shoes", "hats"],
    });
    expect(filters).toMatchObject({
      page: 1,
      rating: undefined,
      priceRange: undefined,
      search: "shoes",
    });
  });
});
