import { useId } from 'react'

import { MARK, MARK_SYMBOL_VIEWBOX } from '@/lib/mark'

type Props = {
  /** Draw the indigo tile behind the symbol (use on light surfaces). */
  tile?: boolean
  /** Stroke-draw the arch, then reveal the rest, once on load. */
  animate?: boolean
  className?: string
  title?: string
}

// The entrance animation is pure CSS (`noor-draw` / `noor-fade` in
// tailwind.css): no JavaScript, works before hydration, and is switched off
// entirely under prefers-reduced-motion.
export function NoorMark({ tile = false, animate = false, className, title }: Props) {
  const id = useId().replace(/:/g, '')
  const c = MARK.colors
  const fade = (delay: number) =>
    animate ? { className: 'noor-fade', style: { animationDelay: `${delay}s` } } : {}

  return (
    <svg
      viewBox={tile ? '0 0 1024 1024' : MARK_SYMBOL_VIEWBOX}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <radialGradient id={`${id}g`} cx="512" cy="650" r="470" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.glow[0]} />
          <stop offset="0.3" stopColor={c.glow[1]} />
          <stop offset="0.62" stopColor={c.glow[2]} />
          <stop offset="1" stopColor={c.glow[3]} />
        </radialGradient>
        <clipPath id={`${id}a`}>
          <path d={MARK.arch} />
        </clipPath>
      </defs>
      {tile && <rect width="1024" height="1024" rx="228" fill={MARK.background} />}
      <g {...fade(0.9)}>
        <path d={MARK.arch} fill={`url(#${id}g)`} />
        <path d={MARK.arch} fill="none" stroke={c.archLine} strokeWidth={44} clipPath={`url(#${id}a)`} />
      </g>
      <path
        d={MARK.arch}
        fill="none"
        stroke={c.archBand}
        strokeWidth={34}
        strokeLinejoin="round"
        {...(animate ? { pathLength: 1, className: 'noor-draw' } : {})}
      />
      <path d={MARK.crescent} fill={c.crescent} fillRule="evenodd" {...fade(1.2)} />
      <g fill="none" stroke={c.arcs} strokeWidth={9} strokeLinecap="round">
        {MARK.arcs.map((d, i) => (
          <path key={d} d={d} {...fade(1.9 - i * 0.2)} />
        ))}
      </g>
      <g strokeLinejoin="round" {...fade(1.0)}>
        <path d={MARK.cover} fill={MARK.background} stroke={c.pearl} strokeWidth={12} />
        <path d={MARK.pageStack} fill={c.pearl} stroke={c.line} strokeWidth={6} />
        <path d={MARK.pageLeft} fill={c.page} stroke={c.line} strokeWidth={6} />
        <path d={MARK.pageRight} fill={c.page} stroke={c.line} strokeWidth={6} />
        <ellipse cx="512" cy="828" rx="20" ry="11" fill={c.line} />
      </g>
    </svg>
  )
}
