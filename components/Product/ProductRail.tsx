"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import ProductsCard from "@/components/Product/ProductsCard";
import { Button } from "@/components/ui/button";
import { Product } from "@prisma/client";

type Props = {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllHref?: string;
  cartIds?: string[];
  wishlistIds?: string[];
};

/**
 * A horizontally scrolling product rail (bestsellers, deals, related, …).
 * Cards get a fixed width so the rail scrolls instead of wrapping.
 */
const ProductRail = ({
  title,
  subtitle,
  products,
  viewAllHref,
  cartIds = [],
  wishlistIds = [],
}: Props) => {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const updateEdges = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges, products.length]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  if (products.length === 0) return null;

  return (
    <section aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {!(edges.start && edges.end) && (
            <div className="hidden gap-1 md:flex">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                aria-label={`Scroll ${title} back`}
                disabled={edges.start}
                onClick={() => scrollByPage(-1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full"
                aria-label={`Scroll ${title} forward`}
                disabled={edges.end}
                onClick={() => scrollByPage(1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
      <div
        ref={scroller}
        onScroll={updateEdges}
        className="flex snap-x gap-4 overflow-x-auto pb-2 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="list"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[180px] shrink-0 snap-start sm:w-[240px]"
            role="listitem"
          >
            <ProductsCard
              product={product}
              isInCart={cartIds.includes(product.id)}
              isWishlisted={wishlistIds.includes(product.id)}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default ProductRail;
