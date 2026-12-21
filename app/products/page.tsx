import { getAllProducts } from "@/actions/product.action";
import { getCartAndWishlistIds } from "@/actions/user-status.action";
import Wrapper from "@/components/Wrapper/Wrapper";
import React from "react";
import ProductGrid from "./_components/ProductGrid";
import { auth } from "@/auth";
import FilterSection from "./_components/Filters/FilterSection";
import TaggedFilters from "./_components/Filters/TaggedFilters";
import SortBy from "./_components/Filters/SortBy";
import Pagination from "@/components/Pagination/Pagination";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { categoryLabel } from "@/constant/CategoryGroups";
import { parseProductFilters } from "@/lib/product-filters";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

const page = async ({ searchParams }: Props) => {
  const filters = {
    ...parseProductFilters(searchParams),
    pageSize: PAGE_SIZE,
  };
  const currentPage = filters.page;

  const session = await auth();

  if (!session?.user?.id) {
    return (
      <Wrapper>
        <div className="py-20 text-center text-muted-foreground">
          Please sign in to browse products.
        </div>
      </Wrapper>
    );
  }

  const [{ data, error, message, totalCount }, statusRes] = await Promise.all([
    getAllProducts(filters),
    getCartAndWishlistIds(),
  ]);

  if (error || !data) {
    return (
      <Wrapper>
        <div className="py-20 text-center text-destructive dark:text-red-400">
          {error ?? message}
        </div>
      </Wrapper>
    );
  }

  const cartIds = statusRes.data?.cartIds ?? [];
  const wishlistIds = statusRes.data?.wishlistIds ?? [];

  const total = totalCount ?? data.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // An old link or bookmark can point past the end of a shorter list
  if (currentPage > totalPages) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      const single = Array.isArray(value) ? value[0] : value;
      if (single && key !== "page") params.set(key, single);
    }
    if (totalPages > 1) params.set("page", String(totalPages));
    redirect(`/products?${params.toString()}`);
  }

  const singleCategory =
    filters.category && !filters.category.includes(",")
      ? filters.category
      : undefined;

  return (
    <Wrapper>
      <div className="py-6">
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {singleCategory ? (
                <BreadcrumbLink asChild>
                  <Link href="/products">Products</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>Products</BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {singleCategory && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>
                    {categoryLabel(singleCategory)}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
          <FilterSection />

          <div className="w-full min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{total}</span>{" "}
                {total === 1 ? "product" : "products"}
                {filters.search && (
                  <>
                    {" "}
                    for{" "}
                    <span className="font-medium text-foreground">
                      “{filters.search}”
                    </span>
                  </>
                )}
                {singleCategory && (
                  <>
                    {" "}
                    in{" "}
                    <span className="font-medium text-foreground">
                      {categoryLabel(singleCategory)}
                    </span>
                  </>
                )}
              </p>
              <SortBy />
            </div>

            <TaggedFilters />

            <div className="mt-4">
              <ProductGrid
                products={data}
                cartIds={cartIds}
                wishlistIds={wishlistIds}
              />
            </div>

            <Pagination currentPage={currentPage} totalPages={totalPages} />
          </div>
        </div>
      </div>
    </Wrapper>
  );
};

export default page;
