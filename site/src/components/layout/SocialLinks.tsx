import { Instagram, Youtube } from 'lucide-react'

function TikTok({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M19.321 5.562a5.109 5.109 0 0 1 -0.443 -0.258 6.234 6.234 0 0 1 -1.138 -0.967c-0.848 -0.971 -1.165 -1.956 -1.282 -2.645h0.005C16.366 1.12 16.406 0.75 16.412 0.75h-3.864v14.943c0 0.201 0 0.399 -0.008 0.595 0 0.024 -0.002 0.047 -0.004 0.073 0 0.011 0 0.022 -0.002 0.033v0.008a3.281 3.281 0 0 1 -1.651 2.604 3.225 3.225 0 0 1 -1.599 0.422c-1.8 0 -3.26 -1.468 -3.26 -3.281s1.459 -3.281 3.26 -3.281a3.23 3.23 0 0 1 1.004 0.159l0.005 -3.935a7.178 7.178 0 0 0 -5.531 1.618 7.584 7.584 0 0 0 -1.655 2.04c-0.163 0.281 -0.779 1.411 -0.853 3.246 -0.047 1.041 0.266 2.12 0.415 2.565v0.009c0.094 0.262 0.457 1.158 1.049 1.913A7.852 7.852 0 0 0 5.391 22.062v-0.009l0.009 0.009c1.871 1.271 3.945 1.188 3.945 1.188 0.359 -0.015 1.562 0 2.928 -0.647 1.515 -0.718 2.377 -1.787 2.377 -1.787a7.43 7.43 0 0 0 1.296 -2.153c0.35 -0.919 0.466 -2.022 0.466 -2.462V8.273c0.047 0.028 0.671 0.441 0.671 0.441s0.9 0.577 2.303 0.952c1.007 0.267 2.363 0.323 2.363 0.323v-3.836c-0.475 0.052 -1.44 -0.098 -2.429 -0.591" />
    </svg>
  )
}

const socials = [
  { href: 'https://instagram.com/jeetzingh', label: 'Instagram', Icon: Instagram },
  { href: 'https://youtube.com/@jeetzingh', label: 'YouTube', Icon: Youtube },
  { href: 'https://www.tiktok.com/@jeetzingh', label: 'TikTok', Icon: TikTok },
]

export default function SocialLinks() {
  return (
    <div className="flex gap-3">
      {socials.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="inline-flex h-11 w-11 items-center justify-center border border-line text-fg transition-colors hover:border-brand hover:bg-brand hover:text-brand-ink"
        >
          <Icon size={20} />
        </a>
      ))}
    </div>
  )
}
