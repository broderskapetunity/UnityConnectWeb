import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectToDatabase } from "@utils/database";
import User from "@models/User";
import bcrypt from "bcrypt";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "E-post og Passord",
      credentials: {
        email: { label: "E-post", type: "text", placeholder: "eksempel@domene.com" },
        password: { label: "Passord", type: "password" },
      },
      async authorize(credentials) {
        await connectToDatabase();

        if (!credentials?.email || !credentials?.password) {
          throw new Error("E-post og passord er påkrevd");
        }

        const user = await User.findOne({ email: credentials.email });
        if (!user) {
          throw new Error("Bruker ikke funnet");
        }

        const isValidPassword = await bcrypt.compare(credentials.password, user.password);
        if (!isValidPassword) {
          throw new Error("Feil passord");
        }

        return { id: user._id, email: user.email };
      },
    }),
  ],
  pages: {
    signIn: "/auth/sign-inn",
    error: "/auth/sign-inn", // Sender brukeren tilbake ved feil
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.email = token.email;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
