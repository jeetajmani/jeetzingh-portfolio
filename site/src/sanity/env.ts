// Set these in .env.local (and in Vercel → Project → Settings → Environment Variables).
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? ''
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
export const apiVersion = '2026-12-01'

if (!projectId && process.env.NODE_ENV !== 'production') {
  console.warn('[sanity] NEXT_PUBLIC_SANITY_PROJECT_ID is not set. Add it to site/.env.local.')
}
