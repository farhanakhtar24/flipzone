import ProductsCard from "@/components/Product/ProductsCard";
import EmptyState from "@/components/EmptyState";
import { SearchX } from "lucide-react";
import { Product } from "@prisma/client";
import React from "react";

type Props = {
  products: Product[];
  cartIds?: string[];
  wishlistIds?: string[];
};

const ProductGrid = ({ products, cartIds = [], wishlistIds = [] }: Props) => {
  return (
    <div className="grid h-full w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {products.length === 0 && (
        <div className="col-span-full">
          <EmptyState
            icon={SearchX}
            title="No products match"
            description="Try a different search, or remove a filter or two."
            actionLabel="Clear search and filters"
            actionHref="/products"
          />
        </div>
      )}
      {products.map((product) => (
        <ProductsCard
          key={product.id}
          product={product}
          isInCart={cartIds.includes(product.id)}
          isWishlisted={wishlistIds.includes(product.id)}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
