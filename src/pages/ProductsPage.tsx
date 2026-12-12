import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductFilters } from "@/components/product/ProductFilters";
import { useProductFilter } from "@/hooks/useProductFilter";
import { useStore } from "@/lib/store/account";

export function ProductsPage() {
  const products = useStore(s => s.catalog);
  const [params] = useSearchParams();

  const { maxPrice, filters, filtered, updateFilter, resetFilters } =
    useProductFilter(products);

  useEffect(() => {
    const search = params.get("search") ?? "";
    const series = params.get("series");
    const category = params.get("category");
    const sort = params.get("sort");
    updateFilter("search", search);
    if (series) updateFilter("series", [series as never]);
    if (category) updateFilter("categories", [category as never]);
    if (
      sort &&
      ["newest", "price-asc", "price-desc", "rating", "popularity"].includes(
        sort,
      )
    )
      updateFilter("sort", sort as never);
  }, [params, updateFilter]);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-400">
            The collection
          </p>
          <h1 className="font-display text-4xl font-black md:text-5xl">
            Shop all merch
          </h1>
          <p className="mt-2 text-muted-foreground">
            {filtered.length} pieces ready for your shelf, wardrobe, or wall.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <SlidersHorizontal className="h-4 w-4" /> Filters update instantly
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <ProductFilters maxPrice={maxPrice}
          filters={filters}
          onUpdate={updateFilter}
          onReset={resetFilters}
          resultCount={filtered.length}
        />
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-border p-8 text-center lg:col-span-1">
            <PackageSearch className="mb-4 h-10 w-10 text-muted-foreground" />
            <h2 className="font-display text-xl font-bold">Nothing matched</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Try widening your search or clearing the filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
