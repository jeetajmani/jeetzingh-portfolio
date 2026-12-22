import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from './env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Pages are rebuilt by the publish webhook (/api/revalidate), so read fresh data rather than the CDN cache.
  useCdn: false,
})
