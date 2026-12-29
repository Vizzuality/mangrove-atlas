import { env } from 'env.mjs';

// Per-environment defaults. NEXT_PUBLIC_FEATURED_FLAGS (JSON, e.g. '{"default-view":true}')
// overrides any of them without a code change.
const DEFAULTS = {
  'default-view': env.NEXT_PUBLIC_ENVIRONMENT !== 'production',
  'iucn-ecoregion': env.NEXT_PUBLIC_ENVIRONMENT === 'development',
  // Map details toggles (labels, GMW country boundaries, admin boundaries, roads).
  // Off (default everywhere): section hidden, every option stays at its default
  // (only GMW country boundaries drawn).
  'map-details': false,
} as const;

export type FeatureFlag = keyof typeof DEFAULTS;

export const isFeatureEnabled = (flag: FeatureFlag): boolean =>
  env.NEXT_PUBLIC_FEATURED_FLAGS[flag] ?? DEFAULTS[flag];
