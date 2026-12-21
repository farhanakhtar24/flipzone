"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { PAGE_ROUTES } from "@/routes";
import {
  getSearchSuggestions,
  SearchSuggestion,
} from "@/actions/search.action";
import { priceFormatter } from "@/util/helper";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

const DEBOUNCE_MS = 250;

const SearchBar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const onProductList = pathname === PAGE_ROUTES.PRODUCTS;
  const activeSearch = onProductList ? (searchParams.get("search") ?? "") : "";

  const [inputValue, setInputValue] = useState(activeSearch);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const isTyping = useRef(false);

  // Follow the URL, e.g. when the search chip is removed or on browser back
  useEffect(() => {
    isTyping.current = false;
    setInputValue(activeSearch);
    setOpen(false);
  }, [activeSearch, pathname]);

  useEffect(() => {
    const q = inputValue.trim();
    setActiveIndex(-1);
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    if (!isTyping.current) return;

    // Ignore answers to older queries that arrive late
    let stale = false;
    const timer = setTimeout(async () => {
      const res = await getSearchSuggestions(q);
      if (stale || !res.success || !res.data) return;
      setSuggestions(res.data);
      setOpen(res.data.length > 0);
    }, DEBOUNCE_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [inputValue]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = () => {
    const value = inputValue.trim();
    isTyping.current = false;
    setOpen(false);
    // Keep the shopper's filters when they refine a search on the list page
    const params = new URLSearchParams(
      onProductList ? searchParams.toString() : "",
    );
    params.delete("page");
    if (value) params.set("search", value);
    else params.delete("search");
    const query = params.toString();
    router.push(`${PAGE_ROUTES.PRODUCTS}${query ? `?${query}` : ""}`);
  };

  const openProduct = (id: string) => {
    isTyping.current = false;
    setOpen(false);
    router.push(`${PAGE_ROUTES.PRODUCTS}/${id}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      const active = open ? suggestions[activeIndex] : undefined;
      if (active) openProduct(active.id);
      else submitSearch();
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (
      (e.key === "ArrowDown" || e.key === "ArrowUp") &&
      suggestions.length > 0
    ) {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      // -1 is the text box itself, so the arrows can return to it
      const slots = suggestions.length + 1;
      setActiveIndex((i) => ((i + 1 + step + slots) % slots) - 1);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative order-last w-full min-w-0 pb-3 md:order-none md:w-auto md:max-w-md md:flex-1 md:pb-0 lg:max-w-xl"
    >
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="product-search"
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined
          }
          placeholder="Search products, brands…"
          autoComplete="off"
          className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
          value={inputValue}
          onChange={(e) => {
            isTyping.current = true;
            setInputValue(e.target.value);
          }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={handleKeyDown}
        />
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border bg-popover shadow-lg">
          <ul
            id="search-suggestions"
            role="listbox"
            aria-label="Suggested products"
            className="divide-y"
          >
            {suggestions.map((s, i) => (
              <li
                key={s.id}
                id={`suggestion-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => openProduct(s.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 p-2.5",
                  i === activeIndex && "bg-accent",
                )}
              >
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-secondary">
                  <Image
                    src={s.thumbnail}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {s.title}
                  </span>
                  {s.category && (
                    <span className="block text-xs capitalize text-muted-foreground">
                      {s.category.replace(/-/g, " ")}
                    </span>
                  )}
                </span>
                <span className="text-sm font-semibold">
                  {priceFormatter(s.price)}
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="w-full border-t p-2.5 text-center text-xs font-medium text-primary hover:bg-accent"
            onClick={submitSearch}
          >
            See all results for “{inputValue.trim()}”
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
