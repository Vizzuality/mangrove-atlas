// @ts-check
import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  /*
   * Server-side Environment variables, not available on the client.
   * Will throw if you access these variables on the client.
   */
  server: {
    NEXTAUTH_URL: z.string().url(),
    NEXTAUTH_SECRET: z.string(),
    AUTH_API_URL: z.string().url(),
    // Comma-separated extra origins allowed to frame /api/auth/sso/authorize,
    // be used as SSO redirect_uri, and call the SSO endpoints cross-origin
    // (e.g. staging MRTT, http://localhost:3000). NEXT_PUBLIC_MRTT_SITE and
    // NEXTAUTH_URL are always allowed.
    SSO_ALLOWED_ORIGINS: z.string().optional(),
    // Contact form mailer (src/app/api/send). Server-only: never prefix with
    // NEXT_PUBLIC_ or the credentials get inlined into the client bundle.
    // Optional so builds don't need them; the route returns 503 when unset.
    SMTP_ADDRESS: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    SMTP_PORT: z.coerce.number().optional(),
    SMTP_USER_NAME: z.string().optional(),
    // Set to 'true' to turn on next-auth debug logging (off by default: it warns on every start).
    NEXTAUTH_DEBUG: z.enum(['true', 'false']).optional(),
  },
  /*
   * Environment variables available on the client (and server).
   *
   * 💡 You'll get type-errors if these are not prefixed with NEXT_PUBLIC_.
   */
  client: {
    NEXT_PUBLIC_API_URL: z.string().url(),
    NEXT_PUBLIC_MRTT_SITE: z.string().url(),
    NEXT_PUBLIC_AUTH_URL: z.string().url(),
    NEXT_PUBLIC_ANALYSIS_API_URL: z.string().url(),
    NEXT_PUBLIC_ANALYSIS_API_PATH: z.enum(['analysis', 'analysis-staging', 'analysis-production']),
    NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN: z.string(),
    NEXT_PUBLIC_PLANET_API_KEY: z.string(),
    NEXT_PUBLIC_TRANSIFEX_API_KEY: z.string(),
    NEXT_PUBLIC_GA_ID: z.string(),
    NEXT_PUBLIC_FEATURED_FLAGS: z
      .string()
      .transform((val) => {
        try {
          return JSON.parse(val);
        } catch {
          return {};
        }
      })
      .pipe(z.record(z.string(), z.boolean()))
      .default({}),
    NEXT_PUBLIC_ENVIRONMENT: z.enum(['development', 'production', 'staging']),
  },
  /*
   * Due to how Next.js bundles environment variables on Edge and Client,
   * we need to manually destructure them to make sure all are included in bundle.
   *
   * 💡 You'll get type-errors if not all variables from `server` & `client` are included here.
   */
  runtimeEnv: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_MRTT_SITE: process.env.NEXT_PUBLIC_MRTT_SITE,
    NEXT_PUBLIC_AUTH_URL: process.env.NEXT_PUBLIC_AUTH_URL,
    NEXT_PUBLIC_ANALYSIS_API_URL: process.env.NEXT_PUBLIC_ANALYSIS_API_URL,
    NEXT_PUBLIC_ANALYSIS_API_PATH: process.env.NEXT_PUBLIC_ANALYSIS_API_PATH,
    NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN: process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN,
    NEXT_PUBLIC_PLANET_API_KEY: process.env.NEXT_PUBLIC_PLANET_API_KEY,
    NEXT_PUBLIC_TRANSIFEX_API_KEY: process.env.NEXT_PUBLIC_TRANSIFEX_API_KEY,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    AUTH_API_URL: process.env.AUTH_API_URL,
    SSO_ALLOWED_ORIGINS: process.env.SSO_ALLOWED_ORIGINS,
    SMTP_ADDRESS: process.env.SMTP_ADDRESS,
    SMTP_PASSWORD: process.env.SMTP_PASSWORD,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER_NAME: process.env.SMTP_USER_NAME,
    NEXTAUTH_DEBUG: process.env.NEXTAUTH_DEBUG,
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
    NEXT_PUBLIC_FEATURED_FLAGS: process.env.NEXT_PUBLIC_FEATURED_FLAGS,
    NEXT_PUBLIC_ENVIRONMENT: process.env.NEXT_PUBLIC_ENVIRONMENT,
  },
});

export default env;
