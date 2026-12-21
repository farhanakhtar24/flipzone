/**
 * Only same-site paths are allowed as post-login destinations, so a crafted
 * link can't use our sign-in page to bounce someone to another website.
 */
export const safeCallbackUrl = (value: unknown): string => {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  try {
    const base = "http://flipzone.invalid";
    const url = new URL(value, base);
    if (url.origin !== base || url.pathname.startsWith("/auth")) return "/";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/";
  }
};

export const signInUrl = (returnTo: string) =>
  `/auth?callbackUrl=${encodeURIComponent(safeCallbackUrl(returnTo))}`;
