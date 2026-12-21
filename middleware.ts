import { NextRequest, NextResponse } from "next/server";
import { PAGE_ROUTES } from "./routes";
import NextAuth from "next-auth";
import authConfig from "./auth.config";
import { signInUrl } from "./lib/callback-url";

// Built from the edge-safe config: the full auth.ts needs Prisma, which cannot
// run in middleware.
const { auth } = NextAuth(authConfig);

const protectedRoutes = [
  PAGE_ROUTES.CART,
  PAGE_ROUTES.CATEGORIES,
  PAGE_ROUTES.ORDERS,
  PAGE_ROUTES.PRODUCTS,
  PAGE_ROUTES.PROFILE,
  PAGE_ROUTES.WISHLIST,
  PAGE_ROUTES.COMPARE,
  "/checkout",
  "/admin",
];

export default async function middleware(request: NextRequest) {
  const session = await auth();

  const isProtected = protectedRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route),
  );

  if (isProtected && !session?.user) {
    const { pathname, search, origin } = request.nextUrl;
    return NextResponse.redirect(
      new URL(signInUrl(`${pathname}${search}`), origin),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
