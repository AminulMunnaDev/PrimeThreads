import OrderTracker from "@/components/OrderTracker";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Track Order — PRIME THREADS",
  description: "Live dispatch and express courier tracking for Prime Threads orders.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  return <OrderTracker initialCode={params.code || ""} />;
}
