import { Hero } from "@/components/home/Hero";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { FranchiseGrid } from "@/components/home/FranchiseGrid";
import { LimitedEditionBanner } from "@/components/home/LimitedEditionBanner";
import { useStore } from "@/lib/store/account";

export function HomePage() {
  const products = useStore(s => s.catalog);
  return (
    <>
      <Hero />
      <ProductCarousel
        title="Fresh from the Vault"
        subtitle="The latest drops for your collection"
        products={products.filter((product) => product.isNew)}
        viewAllHref="/products?sort=newest"
      />
      <LimitedEditionBanner />
      <ProductCarousel
        title="Collector favourites"
        subtitle="The pieces everyone is talking about"
        products={products.filter((product) => product.isBestseller)}
        viewAllHref="/products?sort=popularity"
        accentColor="pink"
      />
      <FranchiseGrid />
    </>
  );
}
