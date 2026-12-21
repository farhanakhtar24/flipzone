import { getUserOrders } from "@/actions/order.action";
import { auth } from "@/auth";
import React from "react";
import OrderList from "./_components/OrderList";

export const dynamic = "force-dynamic";

const page = async () => {
  const session = await auth();

  if (!session?.user?.id) {
    return <div>User not found</div>;
  }

  const { data, message } = await getUserOrders();

  if (!data) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        {message}
      </div>
    );
  }

  return (
    <div className="flex h-fit flex-col">
      <h1 className="mb-5 text-2xl font-bold tracking-tight">Your orders</h1>
      <OrderList orders={data} />
    </div>
  );
};

export default page;
