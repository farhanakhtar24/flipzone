import {
  Cart,
  CartItem,
  OrderedItem,
  OrderStatus,
  Product,
  Review,
  WishlistItem,
} from "@prisma/client";

export interface ApiResponse<T> {
  statusCode: number; // HTTP status code (e.g., 200, 404, 500)
  success: boolean; // Indicates if the operation was successful
  message: string; // Descriptive message about the response
  data?: T; // Generic type to hold response data (if any)
  error?: string; // Error message (if any)
}

/** Reviewer emails stay on the server. */
export type PublicReview = Omit<Review, "reviewerEmail">;

export interface IproductWithCartStatus extends Product {
  isInCart: boolean;
  isWishlisted: boolean;
  isCompared?: boolean;
  /** Bought and paid for — unlocks reviewing. */
  isOrdered?: boolean;
  hasReviewed?: boolean;
  reviews?: PublicReview[];
}

// Interface for Cart Item with Product details
export interface IcartItemWithProduct extends CartItem {
  product: Product;
}

// Interface for Cart with Items
export interface IcartWithItems extends Cart {
  items: IcartItemWithProduct[];
}

export interface IcartSummary {
  cart: IcartWithItems;
}

export interface IorderedItemWithProduct extends OrderedItem {
  product: Product;
}

export interface IOrderSummary {
  orderId: string;
  status: OrderStatus;
  total: number;
  placedAt: Date;
  items: IorderedItemWithProduct[];
}

export interface IWishlistItemWithProduct extends WishlistItem {
  product: Product;
}

export interface IWishlistSummary {
  wishlistId: string;
  items: IWishlistItemWithProduct[];
}
