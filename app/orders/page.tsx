import { OrdersClient } from "@/components/orders/orders-client";
import { getOrderHistory } from "@/lib/data";

export default async function OrdersPage({
  searchParams
}: {
  searchParams: Promise<{ placed?: string }>;
}) {
  const { placed } = await searchParams;
  const { orders, source, isAuthenticated } = await getOrderHistory();

  return (
    <OrdersClient
      fallbackOrders={orders}
      source={source}
      isAuthenticated={isAuthenticated}
      placed={placed}
    />
  );
}
