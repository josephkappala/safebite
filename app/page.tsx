import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { TrustSection } from "@/components/sections/trust-section";
import { getCatalog } from "@/lib/data";

export default async function HomePage() {
  const catalog = await getCatalog();

  return (
    <>
      <CatalogBrowser dishes={catalog.dishes} categories={catalog.categories} source={catalog.source} />
      <TrustSection />
    </>
  );
}
