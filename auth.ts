import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectSequelize } from "@/lib/db/sequelize";
import { AdminUser } from "@/models/AdminUser";
import bcrypt from "bcryptjs";

export const { handlers, auth } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8, // 8 hours
  },
  pages: { signIn: "/admin/login" },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-authjs.session-token"
          : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(creds) {
        const email = String(creds?.email ?? "").trim().toLowerCase();
        const password = String(creds?.password ?? "");
        if (!email || !password) return null;
        try {
          await connectSequelize();

          let user = await AdminUser.findOne({ where: { email } });

          // Compatibility: some deployments use a singular `admin_user` table/legacy schema.
          // Read-only fallback; no auth bypass and no password/hash logging.
          if (!user) {
            try {
              const [rows] = await (await import("@/lib/db/sequelize")).default.query(
                "SELECT id, email, passwordHash, role FROM `admin_users` WHERE LOWER(email) = ? LIMIT 1",
                { replacements: [email] }
              );
              const row = Array.isArray(rows) ? (rows[0] as any) : null;
              if (row?.passwordHash) {
                user = { id: row.id, email: row.email, passwordHash: row.passwordHash, role: row.role || "admin" } as any;
              }
            } catch {
              // ignore and try singular table fallback below
            }
          }

          if (!user) {
            try {
              const [rows] = await (await import("@/lib/db/sequelize")).default.query(
                "SELECT id, email, passwordHash, `password`, role FROM `admin_user` WHERE LOWER(email) = ? LIMIT 1",
                { replacements: [email] }
              );
              const row = Array.isArray(rows) ? (rows[0] as any) : null;
              const hash = String(row?.passwordHash ?? row?.password ?? "");
              if (row && hash) {
                user = { id: row.id, email: row.email, passwordHash: hash, role: row.role || "admin" } as any;
              }
            } catch {
              // table/column may not exist in this deployment
            }
          }

          if (!user) return null;
          const hash = String((user as any).passwordHash ?? "");
          if (!hash) return null;
          const ok = await bcrypt.compare(password, hash);
          if (!ok) return null;
          return { id: String((user as any).id), email: String((user as any).email), role: String((user as any).role || "admin"), name: "Admin" };
        } catch {
          console.error("Admin credentials auth failed during DB lookup/password verification.");
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as { role?: string }).role;
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as { role?: string }).role = token.role as string;
      return session;
    },
  },
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
});
