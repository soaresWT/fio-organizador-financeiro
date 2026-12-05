import { betterAuth } from 'better-auth/minimal';
import { prismaAdapter } from '@better-auth/prisma-adapter';
import { prisma } from './prisma';

const appUrl = process.env.BETTER_AUTH_URL || 'http://localhost:3000';
const configuredSecret = process.env.BETTER_AUTH_SECRET;

export const auth = betterAuth({
  appName: 'Fio',
  baseURL: appUrl,
  secret: configuredSecret || 'local-build-only-secret-configure-better-auth-in-production',
  trustedOrigins: [appUrl],
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    autoSignIn: true,
    requireEmailVerification: false,
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === 'production',
  },
});

export function authReady() {
  if (!process.env.DATABASE_URL || !process.env.BETTER_AUTH_URL || !configuredSecret || configuredSecret.length < 32) return false;
  try {
    const url = new URL(process.env.BETTER_AUTH_URL);
    return process.env.NODE_ENV !== 'production' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
