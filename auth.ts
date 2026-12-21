import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { rateLimit } from "@/lib/rate-limit";
import { getUserById, getUserWithPasswordByEmail } from "@/lib/users";
import { LoginSchema } from "@/schemas/auth";
import authConfig from "./auth.config";

export const RATE_LIMITED_CODE = "rate_limited";

class RateLimitedSignin extends CredentialsSignin {
  code = RATE_LIMITED_CODE;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        // Limited here rather than in the server action so posting straight
        // to /api/auth/callback/credentials can't skip it.
        const { success } = await rateLimit({
          key: `login:${email.toLowerCase()}`,
          limit: 5,
          windowMs: 60_000,
        });
        if (!success) throw new RateLimitedSignin();

        const user = await getUserWithPasswordByEmail(email);
        // Accounts created through Google/GitHub have no password.
        if (!user?.password) return null;
        if (!(await bcrypt.compare(password, user.password))) return null;

        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token }) {
      if (!token.sub) return token;
      const existingUser = await getUserById(token.sub);
      if (existingUser) token.role = existingUser.role;
      return token;
    },
  },
});
