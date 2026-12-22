import Hero from '@/components/home/Hero'
import LatestRecords from '@/components/home/LatestRecords'
import WhatIDo from '@/components/home/WhatIDo'
import Intro from '@/components/home/Intro'
import Testimonials from '@/components/home/Testimonials'
import CtaBand from '@/components/sections/CtaBand'
import { getLatestTracks, getSiteImages, getTestimonials } from '@/sanity/queries'

export default async function Home() {
  const [latest, images, testimonials] = await Promise.all([getLatestTracks(3), getSiteImages(), getTestimonials()])

  return (
    <>
      <Hero />
      <LatestRecords tracks={latest} />
      <WhatIDo />
      <Intro photo={images.intro ?? images.about} />
      <Testimonials items={testimonials} />
      <CtaBand />
    </>
  )
}
