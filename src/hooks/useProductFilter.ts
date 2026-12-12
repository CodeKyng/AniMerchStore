import { useState, useMemo, useCallback } from "react";
import { products } from "@/lib/data/products";
import type { FilterState, Product } from "@/types";

const DEFAULT_FILTER: FilterState = {
  series: [],
  categories: [],
  priceRange: [0, 250],
  minRating: 0,
  inStock: false,
  search: "",
  sort: "newest",
};

export function useProductFilter(initialProducts?: Product[]) {
  const source = initialProducts ?? products;
  const maxPrice = Math.max(250, ...source.map(p => Math.ceil(p.price)));
  const [selected, setFilters] = useState<FilterState>(DEFAULT_FILTER);

  const filters = useMemo<FilterState>(() => ({
    ...selected,
    priceRange: selected.priceRange === DEFAULT_FILTER.priceRange ? [0, maxPrice] : selected.priceRange,
  }), [selected, maxPrice]);
  const filtered = useMemo(() => {
    let result = [...source];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.series.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    if (filters.series.length > 0) {
      result = result.filter((p) => filters.series.includes(p.series));
    }

    if (filters.categories.length > 0) {
      result = result.filter((p) => filters.categories.includes(p.category));
    }

    result = result.filter(
      (p) =>
        p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1],
    );

    if (filters.minRating > 0) {
      result = result.filter((p) => p.rating >= filters.minRating);
    }

    if (filters.inStock) {
      result = result.filter((p) => p.stock > 0);
    }

    switch (filters.sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "popularity":
        result.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
        break;
      case "newest":
      default:
        result.sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));
    }

    return result;
  }, [source, filters]);

  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const resetFilters = () => setFilters(DEFAULT_FILTER);

  return { maxPrice, filters, filtered, updateFilter, resetFilters };
}
