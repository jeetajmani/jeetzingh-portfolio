'use client'

// Sanity Studio, served by the site at /admin (src/app/admin/[[...tool]]/page.tsx).
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { dataset, projectId } from './src/sanity/env'
import { schemaTypes, SINGLETONS } from './src/sanity/schemaTypes'
import { ImportTool } from './src/sanity/components/ImportTool'

export default defineConfig({
  name: 'default',
  title: 'JEETZINGH',
  projectId,
  dataset,
  basePath: '/admin',
  plugins: [
    structureTool({
      // Sidebar: the one Site images document first, then the list of tracks.
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Site images')
              .id('siteImages')
              .child(S.document().schemaType('siteImages').documentId('siteImages').title('Site images')),
            S.divider(),
            S.documentTypeListItem('track').title('Tracks'),
            S.documentTypeListItem('testimonial').title('Testimonials'),
          ]),
    }),
  ],
  // Import tab: turns a Spotify playlist into draft tracks.
  tools: (prev) => [...prev, { name: 'import', title: 'Import', component: ImportTool }],
  schema: {
    types: schemaTypes,
    // Hide singletons from "Create new".
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
  },
  document: {
    // Singletons can be edited and published, never duplicated or deleted.
    actions: (actions, { schemaType }) =>
      SINGLETONS.has(schemaType)
        ? actions.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : actions,
  },
})
