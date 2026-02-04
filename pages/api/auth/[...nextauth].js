import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { MongoDBAdapter } from '@next-auth/mongodb-adapter';
import clientPromise from '../../../lib/mongodb';
import { compare } from 'bcryptjs';

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),

  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email:    { label: 'Email',    type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const client = await clientPromise;
        const users  = client.db().collection('users');

        const email = String(credentials.email).trim().toLowerCase();

        const user = await users.findOne({ email });
        if (!user) return null;

        const isValid = await compare(credentials.password, user.password);
        if (!isValid) return null;

        return {
          id:    user._id.toString(),
          name:  user.name ?? '',
          email: user.email ?? email,
          role:  user.role || 'user',
          isSubscribed: Boolean(user.isSubscribed) || (user.role === 'admin'),
        };
      },
    }),
  ],

  // --- IFRAME COOKIE FIX START ---
  useSecureCookies: process.env.NODE_ENV === "production",
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production" ? `__Secure-next-auth.session-token` : `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
      },
    },
    callbackUrl: {
      name: process.env.NODE_ENV === "production" ? `__Secure-next-auth.callback-url` : `next-auth.callback-url`,
      options: {
        sameSite: 'none',
        path: '/',
        secure: true,
      },
    },
    csrfToken: {
      name: process.env.NODE_ENV === "production" ? `__Host-next-auth.csrf-token` : `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'none',
        path: '/',
        secure: true,
      },
    },
  },
  // --- IFRAME COOKIE FIX END ---

  secret: process.env.NEXTAUTH_SECRET,

  pages: {
    signIn: '/login',
  },

  session: {
    strategy: 'jwt',
  },

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id           = user.id;
        token.name         = user.name;
        token.email        = user.email;
        token.role         = user.role;
        token.isSubscribed = user.isSubscribed;
      }

      if (trigger === "update" && session?.isSubscribed !== undefined) {
        token.isSubscribed = session.isSubscribed;
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user = {
          id:           token.id,
          name:         token.name,
          email:        token.email,
          role:         token.role,
          isSubscribed: Boolean(token.isSubscribed),
        };
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
};

export default NextAuth(authOptions);