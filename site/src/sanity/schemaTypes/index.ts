import { siteImagesType } from './siteImagesType'
import { trackType } from './trackType'
import { testimonialType } from './testimonialType'

export const schemaTypes = [trackType, testimonialType, siteImagesType]

// Document types that exist exactly once (no "create new", no delete).
export const SINGLETONS = new Set(['siteImages'])
