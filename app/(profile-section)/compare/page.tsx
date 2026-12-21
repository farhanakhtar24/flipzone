import { getComparisonProducts } from "@/actions/comparison.action";
import { auth } from "@/auth";
import ComparisonTable from "./_components/ComparisonTable";
import EmptyState from "@/components/EmptyState";
import { Scale } from "lucide-react";

export const dynamic = "force-dynamic";

const ComparePage = async () => {
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-20 text-center">
        <p className="text-muted-foreground">
          Please sign in to compare products.
        </p>
      </div>
    );
  }

  const { data: products, message } = await getComparisonProducts();

  if (!products) {
    return (
      <div className="p-10 text-center text-destructive dark:text-red-400">
        {message}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={Scale}
        title="Nothing to compare yet"
        description="Tick “Compare” on up to four product pages to see them side by side."
        actionLabel="Find products"
        actionHref="/products"
      />
    );
  }

  return (
    <div className="w-full">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">
        Compare Products ({products.length})
      </h1>
      <ComparisonTable products={products} />
    </div>
  );
};

export default ComparePage;
