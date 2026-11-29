'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/useReducedMotion'

// WebGL backdrops are decorative: they load lazily (never server-rendered),
// mount only once their area nears the viewport, and are skipped entirely
// when the visitor prefers reduced motion. The static CSS backdrop underneath
// carries the look on its own.

const LightRays = dynamic(() => import('@/components/reactbits/LightRays'), { ssr: false })
const Aurora = dynamic(() => import('@/components/reactbits/Aurora'), { ssr: false })

function useNearViewport<T extends Element>() {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, near] as const
}

function saveData() {
  return !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
}

/**
 * Hero moonbeam. Starts on the first interaction (so it never competes with
 * first paint), and is skipped on small screens and in data-saver mode — the
 * hero photo already carries the moonlight there.
 */
export function MoonRays({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const [ref, near] = useNearViewport<HTMLDivElement>()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (saveData() || window.matchMedia('(max-width: 767px)').matches) return
    // Start on the visitor's first sign of life rather than during load, so the
    // WebGL work never competes with first paint or hydration.
    const events = ['pointermove', 'pointerdown', 'scroll', 'keydown', 'touchstart'] as const
    const start = () => {
      setReady(true)
      events.forEach((e) => window.removeEventListener(e, start))
    }
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }))
    return () => events.forEach((e) => window.removeEventListener(e, start))
  }, [])
  return (
    <div ref={ref} aria-hidden="true" className={className}>
      {near && ready && !reduce && (
        <LightRays
          raysOrigin="top-center"
          raysColor="#BFD3F5"
          raysSpeed={0.35}
          lightSpread={0.7}
          rayLength={1.6}
          intensity={0.55}
          glow={0.4}
          haze={0.2}
          followMouse={false}
          cursorShadow={false}
          clickPulse={false}
          opacity={0.7}
          maxDevicePixelRatio={1.5}
        />
      )}
    </div>
  )
}

/**
 * Soft moonlit aurora behind the closing call to action. Its edges are masked
 * so it melts into the sections around it; skipped in data-saver mode.
 */
export function MoonAurora({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const [ref, near] = useNearViewport<HTMLDivElement>()
  const [allowed, setAllowed] = useState(false)
  useEffect(() => setAllowed(!saveData()), [])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{
        maskImage: 'linear-gradient(to bottom, transparent, black 22%, black 65%, transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 22%, black 65%, transparent)',
      }}
    >
      {near && allowed && !reduce && (
        <Aurora
          colorStops={['#1F2A5A', '#7C8CE0', '#3A4799']}
          amplitude={0.8}
          blend={0.6}
          speed={0.35}
          height={0.5}
          glow={0.5}
          brightness={0.75}
          mouseInteraction={false}
          intro={false}
        />
      )}
    </div>
  )
}
