"use server";

import { db } from "@/db";
import { ApiResponse, IOrderSummary } from "@/interfaces/actionInterface";
import {
  requireUser,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/auth-guard";
import { CANCELLABLE_STATUSES } from "@/constant/OrderTransitions";
import { cancelAndRefundOrder } from "@/lib/cancel-order";
import { revalidatePath } from "next/cache";

export const cancelOrder = async (
  orderId: string,
): Promise<ApiResponse<null>> => {
  const session = await requireUser();
  if (!session) return unauthorizedResponse();

  if (!orderId || typeof orderId !== "string") {
    return { statusCode: 400, success: false, message: "Invalid order." };
  }

  try {
    const order = await db.order.findFirst({
      where: { id: orderId, userId: session.user.id },
      include: { items: true },
    });

    if (!order) {
      return { statusCode: 404, success: false, message: "Order not found." };
    }

    if (!CANCELLABLE_STATUSES.includes(order.status)) {
      return {
        statusCode: 400,
        success: false,
        message: `Orders with status ${order.status} cannot be cancelled.`,
      };
    }

    const result = await cancelAndRefundOrder(order);
    if (result.success) revalidatePath("/", "layout");
    return result;
  } catch (error) {
    console.error("Error cancelling order:", error);
    return serverErrorResponse("Failed to cancel the order.");
  }
};

export const getUserOrders = async (): Promise<
  ApiResponse<IOrderSummary[]>
> => {
  const session = await requireUser();
  if (!session) return unauthorizedResponse();

  const userId = session.user.id;

  try {
    const orders = await db.order.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    const orderSummaries: IOrderSummary[] = orders.map((order) => ({
      orderId: order.id,
      status: order.status,
      total: order.total,
      placedAt: order.createdAt,
      items: order.items,
    }));

    return {
      statusCode: 200,
      success: true,
      message: "Orders fetched successfully.",
      data: orderSummaries,
    };
  } catch (error) {
    console.error("Error fetching orders:", error);
    return serverErrorResponse(
      "Failed to fetch orders. Please try again later.",
    );
  }
};

export const getOrderById = async (
  orderId: string,
): Promise<ApiResponse<IOrderSummary>> => {
  const session = await requireUser();
  if (!session) return unauthorizedResponse();

  try {
    // Scope the lookup to the requesting user's orders only
    const order = await db.order.findFirst({
      where: {
        id: orderId,
        userId: session.user.id,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return {
        statusCode: 404,
        success: false,
        message: "Order not found.",
      };
    }

    const orderSummary: IOrderSummary = {
      orderId: order.id,
      status: order.status,
      total: order.total,
      placedAt: order.createdAt,
      items: order.items,
    };

    return {
      statusCode: 200,
      success: true,
      message: "Order fetched successfully.",
      data: orderSummary,
    };
  } catch (error) {
    console.error("Error fetching order:", error);
    return serverErrorResponse(
      "Failed to fetch the order. Please try again later.",
    );
  }
};
