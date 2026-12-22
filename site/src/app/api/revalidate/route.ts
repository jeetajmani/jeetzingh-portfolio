import { revalidatePath } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'
import { parseBody } from 'next-sanity/webhook'

// Called by a Sanity webhook whenever a track, testimonial or site image is published, so pages update without a
// redeploy.
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'SANITY_REVALIDATE_SECRET is not set' }, { status: 500 })
  }

  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret)
    if (!isValidSignature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    if (body?._type === 'track') {
      // The Work page, and the homepage's latest records.
      revalidatePath('/mywork')
      revalidatePath('/')
    } else if (body?._type === 'testimonial') {
      revalidatePath('/')
    } else if (body?._type === 'siteImages') {
      revalidatePath('/')
      revalidatePath('/about')
      revalidatePath('/whatido')
    } else {
      revalidatePath('/', 'layout')
    }
    return NextResponse.json({ revalidated: true, type: body?._type ?? 'all' })
  } catch {
    return NextResponse.json({ error: 'Failed to revalidate' }, { status: 500 })
  }
}
