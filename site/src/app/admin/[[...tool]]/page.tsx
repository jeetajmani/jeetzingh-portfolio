import { NextStudio } from 'next-sanity/studio'
import config from '../../../../sanity.config'

// The Studio is a single-page app; Next only serves its shell.
export const dynamic = 'force-static'
export { metadata, viewport } from 'next-sanity/studio'

export default function AdminPage() {
  return <NextStudio config={config} />
}
