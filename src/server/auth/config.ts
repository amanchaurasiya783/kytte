import { type DefaultSession, type NextAuthConfig } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter} from "@auth/mongodb-adapter";
import { getMongoClient } from "../dbConnect";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      email: string;
      name: string;
      image: string;
      role: string;
    } & DefaultSession["user"];
  }

  interface User {
    role?: string;
    image?: string | null | undefined;
    // ...other properties
    // role: UserRole;
  }
}

export const authOptions: NextAuthConfig = {
  adapter: MongoDBAdapter(getMongoClient),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    ],
  callbacks: {
    async redirect({ url, baseUrl }) {
      // console.log("redirect", url, baseUrl);
      
      if (url.startsWith('/')) return `${baseUrl}${url}`
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },

    async signIn({profile, user }) {
      // console.log("profile---", profile);

      if (user) {
        user.role = user.role || 'user';
        user.image = user.image || profile?.picture || null;
      }

      return true;
    },

    async jwt({ token, user, trigger, session }) {
      token.role = 'user';
      // console.log("token---", token);

      if (trigger === "update" && user) {
        token = {...token, ...session};
      }
      
      return token;
    },

    async session({ session, token }) {
      if(session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.image = token.picture as string;
        session.user.role = token.role as string;
      }
      // console.log("session signin ---", session);
      return session;
      },
    },
  secret: process.env.NEXTAUTH_SECRET!,
  session: {
    strategy: "jwt",
    maxAge: 2 * 24 * 60 * 60, // 2 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  trustHost: true,
}
