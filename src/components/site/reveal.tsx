import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useRef } from "react"

/**
 * Scroll reveal wrapper for public-page sections. Each direct child fades and
 * rises once when it enters the viewport; reduced motion keeps everything
 * visible without animation.
 */
export function Reveal({
  children,
  className,
  stagger = 0.08,
  y = 26,
}: {
  children: React.ReactNode
  className?: string
  stagger?: number
  y?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const mm = gsap.matchMedia()

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { motion } = context.conditions as { motion: boolean }
          if (!motion || !ref.current) return
          const items = Array.from(ref.current.children) as HTMLElement[]
          items.forEach((item, index) => {
            gsap.fromTo(
              item,
              { autoAlpha: 0, y },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.6,
                ease: "power2.out",
                delay: (index % 4) * (stagger / 4),
                scrollTrigger: {
                  trigger: item,
                  start: "top 90%",
                  once: true,
                },
              },
            )
          })
        },
      )

      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
