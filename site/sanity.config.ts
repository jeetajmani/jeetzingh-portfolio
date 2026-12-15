'use client'

// Sanity Studio, served by the site at /admin (src/app/admin/[[...tool]]/page.tsx).
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { dataset, projectId } from './src/sanity/env'
import { schemaTypes } from './src/sanity/schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'JEETZINGH',
  projectId,
  dataset,
  basePath: '/admin',
  plugins: [structureTool()],
  schema: { types: schemaTypes },
})
