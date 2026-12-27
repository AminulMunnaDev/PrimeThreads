import PrimeStorefront from "@/components/PrimeStorefront";
import { getProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products, source } = await getProducts();
  return <PrimeStorefront products={products} source={source} />;
}
