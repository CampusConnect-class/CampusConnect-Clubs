import Credentials from "next-auth/providers/credentials";
import NextAuth from "next-auth";
import { authorizeCredentials } from "@/lib/auth/authorize-credentials";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: authorizeCredentials,
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
      }

      return token;
    },
    session({ session, token }) {
      if (
        session.user &&
        token.sub &&
        (token.role === "student" || token.role === "club_officer")
      ) {
        session.user.id = token.sub;
        session.user.role = token.role;
      }

      return session;
    },
  },
});
