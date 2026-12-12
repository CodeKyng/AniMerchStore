import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { cn, formatPrice } from "@/lib/utils";
import type { FilterState, Series, Category } from "@/types";

const SERIES_OPTIONS: Series[] = [
  "Demon Slayer",
  "Jujutsu Kaisen",
  "One Piece",
  "Attack on Titan",
  "Spy x Family",
  "Chainsaw Man",
];

const CATEGORY_OPTIONS: Category[] = [
  "Apparel",
  "Figures",
  "Posters",
  "Keychains",
  "Acrylic Stands",
  "Exclusive Drops",
];

const RATING_OPTIONS = [4.5, 4, 3.5, 3];

interface FiltersProps {
  maxPrice: number;
  filters: FilterState;
  onUpdate: <K extends keyof FilterState>(
    key: K,
    value: FilterState[K],
  ) => void;
  onReset: () => void;
  resultCount: number;
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between w-full py-2 text-sm font-semibold text-foreground"
      >
        {title}
        {open ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ProductFilters({ maxPrice,
  filters,
  onUpdate,
  onReset,
  resultCount,
}: FiltersProps) {
  const activeCount =
    filters.series.length +
    filters.categories.length +
    (filters.inStock ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.priceRange[0] > 0 || filters.priceRange[1] < maxPrice ? 1 : 0);

  const toggleSeries = (s: Series) => {
    onUpdate(
      "series",
      filters.series.includes(s)
        ? filters.series.filter((x) => x !== s)
        : [...filters.series, s],
    );
  };

  const toggleCategory = (c: Category) => {
    onUpdate(
      "categories",
      filters.categories.includes(c)
        ? filters.categories.filter((x) => x !== c)
        : [...filters.categories, c],
    );
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm">Filters</span>
          {activeCount > 0 && (
            <Badge
              variant="default"
              className="text-xs h-5 w-5 p-0 flex items-center justify-center"
            >
              {activeCount}
            </Badge>
          )}
        </div>
        {activeCount > 0 && (
          <button
            onClick={onReset}
            className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
          >
            <X className="w-3 h-3" /> Clear all
          </button>
        )}
      </div>

      <p className="text-xs text-muted-foreground mb-4">
        {resultCount} products found
      </p>

      <div className="space-y-1 divide-y divide-border/50">
        {/* Series */}
        <FilterSection title="Series">
          <div className="space-y-2.5 mt-2">
            {SERIES_OPTIONS.map((s) => (
              <label
                key={s}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <Checkbox
                  checked={filters.series.includes(s)}
                  onCheckedChange={() => toggleSeries(s)}
                />
                <span
                  className={cn(
                    "text-sm transition-colors",
                    filters.series.includes(s)
                      ? "text-foreground font-medium"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {s}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Category */}
        <FilterSection title="Category">
          <div className="space-y-2.5 mt-2">
            {CATEGORY_OPTIONS.map((c) => (
              <label
                key={c}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <Checkbox
                  checked={filters.categories.includes(c)}
                  onCheckedChange={() => toggleCategory(c)}
                />
                <span
                  className={cn(
                    "text-sm transition-colors",
                    filters.categories.includes(c)
                      ? "text-foreground font-medium"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {c}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Price range */}
        <FilterSection title="Price Range">
          <div className="mt-4 px-1">
            <Slider
              min={0}
              max={maxPrice}
              step={5}
              value={filters.priceRange}
              onValueChange={(v) =>
                onUpdate("priceRange", v as [number, number])
              }
            />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>{formatPrice(filters.priceRange[0])}</span>
              <span>{formatPrice(filters.priceRange[1])}</span>
            </div>
          </div>
        </FilterSection>

        {/* Rating */}
        <FilterSection title="Min Rating">
          <div className="space-y-2 mt-2">
            {RATING_OPTIONS.map((r) => (
              <button
                key={r}
                onClick={() =>
                  onUpdate("minRating", filters.minRating === r ? 0 : r)
                }
                className={cn(
                  "flex items-center gap-1.5 text-sm transition-colors w-full",
                  filters.minRating === r
                    ? "text-amber-400 font-medium"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {"★".repeat(Math.floor(r))}
                {r % 1 ? "½" : ""}
                <span className="ml-1">{r}+</span>
              </button>
            ))}
          </div>
        </FilterSection>

        {/* Availability */}
        <FilterSection title="Availability">
          <label className="flex items-center gap-2 cursor-pointer group mt-2">
            <Checkbox
              checked={filters.inStock}
              onCheckedChange={(v) => onUpdate("inStock", !!v)}
            />
            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
              In Stock Only
            </span>
          </label>
        </FilterSection>
      </div>
    </div>
  );
}
