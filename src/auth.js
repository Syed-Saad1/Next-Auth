import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import {
  createSession,
  revokeSession,
  verifySession,
} from "@/services/session.service";
import { loginSchema } from "@/validations/auth.validation";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const session = await createSession({ userId: user.id });
        token.sessionId = session.id;
      } else {
        if (
          typeof token.id !== "string" ||
          typeof token.sessionId !== "string"
        ) {
          return null;
        }

        try {
          await verifySession({
            sessionId: token.sessionId,
            userId: token.id,
          });
        } catch (error) {
          if (
            [
              "SESSION_NOT_FOUND",
              "INVALID_SESSION",
              "SESSION_EXPIRED",
              "SESSION_REVOKED",
            ].includes(error.message)
          ) {
            return null;
          }

          throw error;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
      }

      return session;
    },
  },

  events: {
    async signOut({ token }) {
      if (
        typeof token?.id === "string" &&
        typeof token.sessionId === "string"
      ) {
        await revokeSession({
          sessionId: token.sessionId,
          userId: token.id,
        });
      }
    },
  },

  providers: [
    Credentials({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const result = loginSchema.safeParse(credentials);

        if (!result.success) {
          return null;
        }

        const { email, password } = result.data;

        const user = await prisma.user.findUnique({
          where: {
            email,
          },
        });

        if (!user) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          password,
          user.passwordHash,
        );

        if (!isPasswordValid) {
          return null;
        }

        if (!user.isVerified) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },

  pages: {
    signIn: "/auth/login",
  },
});
