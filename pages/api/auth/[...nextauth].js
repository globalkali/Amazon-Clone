import NextAuth from "next-auth"
import GithubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"

import { MongoDBAdapter } from "@next-auth/mongodb-adapter"
import getMongoClient from "./lib/mongodb"
import CredentialsProvider from "next-auth/providers/credentials";

import db from "../../../utils/db";
import User from "../../../models/User";
import bcrypt from "bcrypt";
import { isDemo } from "../../../utils/demo";
import * as demo from "../../../utils/demoStore";
import { normalizeLogin } from "../../../utils/adminLogin";

const findById = async (id) => {
  if (isDemo()) return demo.findUserById(id);
  await db.connectDb();
  return User.findById(id);
};

const findByLogin = async (login) => {
  if (isDemo()) return demo.findUserByEmail(login);
  await db.connectDb();
  return User.findOne({ email: normalizeLogin(login) });
};

// Google and GitHub only appear once their keys are filled in, and they need a database.
const socialProviders = isDemo() ? [] : [
  process.env.GITHUB_ID && process.env.GITHUB_SECRET &&
    GithubProvider({ clientId: process.env.GITHUB_ID, clientSecret: process.env.GITHUB_SECRET }),
  process.env.GOOGLE_ID && process.env.GOOGLE_SECRET &&
    GoogleProvider({ clientId: process.env.GOOGLE_ID, clientSecret: process.env.GOOGLE_SECRET }),
].filter(Boolean);

export const authOptions = {
    adapter: socialProviders.length ? MongoDBAdapter(getMongoClient()) : undefined,
  // Configure one or more authentication providers
  providers: [
    CredentialsProvider({
      name: "Credentials",
      async authorize(credentials, req) {
        const email  = credentials.email;
        const password = credentials.password;
        const user = await findByLogin(email);
        if (user) {
          await signInUser({ password, user });
          // Never hand the password hash on to NextAuth.
          return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, role: user.role };
        } else {
          throw new Error("No account found with this email or username.")
        }
      }
    }),
    ...socialProviders,
    // ...add more providers here
  ],
  callbacks: {
    async jwt({ token, user }) {
      // `user` is only set at sign-in; copy the role into the token so
      // middleware and API routes can check it without a database call.
      if (user) {
        token.role = user.role || "user";
      }
      return token;
    },
    async session({ session, token }) {
      const user = await findById(token.sub);
      if (!user) return {}; // the account no longer exists, so treat it as signed out
      session.user.id = user._id.toString();
      session.user.name = user.name;
      session.user.email = user.email;
      session.user.image = user.image;
      session.user.role = user.role || "user";
      token.role = user.role || "user";
      return session; 
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.JWT_SECRET,
}

export default NextAuth(authOptions);

export const signInUser = async ({ password, user }) => {
  if(!password) {
    throw new Error("Please enter your password.")
  }
  const testPassword = await bcrypt.compare(password, user.password)
  if(!testPassword) {
    throw new Error("Email or Password is Wrong!")
  } else {
    return user;
  }
}