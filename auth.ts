import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectSequelize, getSequelize } from "@/lib/db/sequelize";
import { AdminUser } from "@/models/AdminUser";
import bcrypt from "bcryptjs";

/**
 * Quote an identifier using the active dialect so the legacy admin lookup
 * works on MySQL (backticks) and PostgreSQL (double quotes) alike.
 */
function quote(identifier: string) {
  return getSequelize().getQueryInterface().quoteIdentifier(identifier);
}

async function findLegacyAdmin(
  table: string,
  columns: string[],
  email: string,
): Promise<Record<string, unknown> | null> {
  try {
    const columnsSql = columns.map((column) => quote(column)).join(", ");
    const [rows] = await getSequelize().query(
      `SELECT ${columnsSql} FROM ${quote(table)} WHERE LOWER(${quote("email")}) = ? LIMIT 1`,
      { replacements: [email] },
    );
    return Array.isArray(rows) ? ((rows[0] as Record<string, unknown>) ?? null) : null;
  } catch {
    // Table/column may not exist in this deployment.
    return null;
  }
}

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
            const row = await findLegacyAdmin(
              "admin_users",
              ["id", "email", "passwordHash", "role"],
              email,
            );
            if (row?.passwordHash) {
              user = {
                id: row.id,
                email: row.email,
                passwordHash: row.passwordHash,
                role: row.role || "admin",
              } as unknown as AdminUser;
            }
          }

          if (!user) {
            const row = await findLegacyAdmin(
              "admin_user",
              ["id", "email", "passwordHash", "password", "role"],
              email,
            );
            const hash = String(row?.passwordHash ?? row?.password ?? "");
            if (row && hash) {
              user = {
                id: row.id,
                email: row.email,
                passwordHash: hash,
                role: row.role || "admin",
              } as unknown as AdminUser;
            }
          }

          if (!user) return null;
          const hash = String((user as unknown as { passwordHash?: string }).passwordHash ?? "");
          if (!hash) return null;
          const ok = await bcrypt.compare(password, hash);
          if (!ok) return null;
          return {
            id: String((user as unknown as { id: string }).id),
            email: String((user as unknown as { email: string }).email),
            role: String((user as unknown as { role?: string }).role || "admin"),
            name: "Admin",
          };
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
