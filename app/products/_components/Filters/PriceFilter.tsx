"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryParam } from "@/hooks/use-query-params";
import { parsePriceRange } from "@/lib/product-filters";
import { cn } from "@/lib/utils";

const MAX_PRICE = 1_000_000;
const NO_RANGE: [number, number] = [0, MAX_PRICE];

const PRESETS: { label: string; range: [number, number] }[] = [
  { label: "Under $25", range: [0, 25] },
  { label: "$25 – $100", range: [25, 100] },
  { label: "$100 – $500", range: [100, 500] },
  { label: "$500 & up", range: [500, MAX_PRICE] },
];

/** Presets plus exact bounds: half the catalog costs under $100. */
const PriceFilter = () => {
  const [[min, max], setRange] = useQueryParam<[number, number]>({
    key: "priceRange",
    defaultValue: NO_RANGE,
    parser: (params) => parsePriceRange(params.get("priceRange")) ?? NO_RANGE,
    serializer: ([lo, hi]) =>
      lo === 0 && hi === MAX_PRICE ? null : `[${lo},${hi}]`,
  });
  const [minInput, setMinInput] = useState("");
  const [maxInput, setMaxInput] = useState("");

  useEffect(() => {
    setMinInput(min > 0 ? String(min) : "");
    setMaxInput(max < MAX_PRICE ? String(max) : "");
  }, [min, max]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const range = parsePriceRange(`${minInput || 0},${maxInput || MAX_PRICE}`);
    if (range) setRange(range);
  };

  return (
    <div className="space-y-3 p-1">
      <div className="grid grid-cols-2 gap-2">
        {PRESETS.map(({ label, range }) => {
          const active = min === range[0] && max === range[1];
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => setRange(active ? NO_RANGE : range)}
              className={cn(
                "rounded-md border px-2 py-2 text-xs transition-colors",
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "hover:bg-muted",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Input
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Min"
          aria-label="Minimum price in dollars"
          className="h-9 px-2"
          value={minInput}
          onChange={(e) => setMinInput(e.target.value)}
        />
        <span className="text-muted-foreground">–</span>
        <Input
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Max"
          aria-label="Maximum price in dollars"
          className="h-9 px-2"
          value={maxInput}
          onChange={(e) => setMaxInput(e.target.value)}
        />
        <Button type="submit" size="sm" variant="secondary">
          Go
        </Button>
      </form>
    </div>
  );
};

export default PriceFilter;
