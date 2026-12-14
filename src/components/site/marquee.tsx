const PHRASE = ["10 SABORES", "UN MISMO ANTOJO", "DELIVERY Y RESERVAS EN CASA"]

/**
 * Infinite flavour ticker. Purely CSS so it runs before hydration; the track is
 * duplicated and translated by -50% for a seamless loop.
 */
export function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div className="flex shrink-0" key={copy}>
            {[0, 1, 2].map((rep) =>
              PHRASE.map((word) => (
                <span key={`${rep}-${word}`} className="flex items-center">
                  <span className="font-display text-[clamp(1.35rem,3.4vw,2.1rem)] leading-none tracking-[0.02em] text-cream uppercase">
                    {word}
                  </span>
                  <Flame />
                </span>
              )),
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Flame() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mx-[clamp(1rem,3vw,2.4rem)] h-[clamp(14px,1.6vw,20px)] w-[clamp(14px,1.6vw,20px)] shrink-0 text-orange"
      fill="currentColor"
    >
      <path d="M12 1.5c.4 3.2-1.1 5-2.8 6.6C7 10 5 11.9 5 15.2 5 19.3 8.2 22.5 12 22.5s7-3.2 7-7.4c0-3-1.7-5.6-3.4-7.5-.4 1.5-1.1 2.4-2.1 3.1.5-3-1-6.3-1.5-9.2Z" />
    </svg>
  )
}
