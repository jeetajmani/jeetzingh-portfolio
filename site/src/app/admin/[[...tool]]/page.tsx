import { NextStudio } from 'next-sanity/studio'
import config from '../../../../sanity.config'
import { projectId } from '@/sanity/env'

// The Studio is a single-page app; Next only serves its shell.
export const dynamic = 'force-static'
export { metadata, viewport } from 'next-sanity/studio'

export default function AdminPage() {
  // Without a project ID the Studio throws on the server and the page 500s.
  // Say what's missing instead (it's read at build time, so a redeploy is needed after adding it).
  if (!projectId) {
    return (
      <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 560, margin: '15vh auto', padding: '0 24px', lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 24, marginBottom: 12 }}>Sanity isn’t configured for this deployment</h1>
        <p>
          <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> was not set when this version was built. Add it (and{' '}
          <code>NEXT_PUBLIC_SANITY_DATASET</code>) in Vercel → Settings → Environment Variables for this environment,
          then redeploy.
        </p>
      </main>
    )
  }
  return <NextStudio config={config} />
}
