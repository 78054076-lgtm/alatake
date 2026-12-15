import { useState } from "react"

import { EXTRAS, WING_FLAVORS, formatSoles } from "#/data/menu"

import type { StoreConfig } from "#/data/orders.server"

const SAUCE_STYLES: Record<string, { fill: string; glow: string }> = {
  "salsa-bbq": { fill: "#9E2A1C", glow: "rgba(210, 55, 35, 0.75)" },
  "salsa-bbq-hot": { fill: "#E62E1B", glow: "rgba(255, 60, 40, 0.8)" },
  "honey-mustard": { fill: "#F5B800", glow: "rgba(255, 200, 20, 0.75)" },
  acevichada: { fill: "#F5E6D3", glow: "rgba(255, 240, 215, 0.7)" },
  maracumango: { fill: "#FF8C00", glow: "rgba(255, 150, 20, 0.8)" },
  limonkay: { fill: "#FFE600", glow: "rgba(255, 235, 30, 0.85)" },
  "alitas-ahumadas": { fill: "#B83B1E", glow: "rgba(215, 70, 35, 0.75)" },
  "alitas-broster": { fill: "#E08E2B", glow: "rgba(240, 155, 50, 0.75)" },
  "bbq-maracuya": { fill: "#D95314", glow: "rgba(235, 95, 30, 0.8)" },
  "mango-habanero": { fill: "#FF4D00", glow: "rgba(255, 85, 10, 0.85)" },
}

function getSauceColor(flavorId: string, flavorName: string) {
  const key = flavorId.toLowerCase()
  if (SAUCE_STYLES[key]) return SAUCE_STYLES[key]

  const name = flavorName.toLowerCase()
  if (name.includes("hot")) return SAUCE_STYLES["salsa-bbq-hot"]
  if (name.includes("bbq") && name.includes("maracuy"))
    return SAUCE_STYLES["bbq-maracuya"]
  if (name.includes("bbq")) return SAUCE_STYLES["salsa-bbq"]
  if (name.includes("honey")) return SAUCE_STYLES["honey-mustard"]
  if (name.includes("acevichada")) return SAUCE_STYLES["acevichada"]
  if (name.includes("maracumango")) return SAUCE_STYLES["maracumango"]
  if (name.includes("limonkay")) return SAUCE_STYLES["limonkay"]
  if (name.includes("ahumada")) return SAUCE_STYLES["alitas-ahumadas"]
  if (name.includes("bróster") || name.includes("broster"))
    return SAUCE_STYLES["alitas-broster"]
  if (name.includes("habanero")) return SAUCE_STYLES["mango-habanero"]

  return { fill: "#FF5400", glow: "rgba(255, 84, 0, 0.8)" }
}

function WingBone({
  filled,
  sauceColor,
  glowColor,
}: {
  filled: boolean
  sauceColor: string
  glowColor: string
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`h-8 w-8 overflow-visible transition-transform duration-300 ${
        filled
          ? "scale-110 group-hover/btn:animate-bounce"
          : "opacity-85 group-hover/btn:scale-115 group-hover/btn:-rotate-12"
      }`}
      style={
        filled ? { filter: `drop-shadow(0 0 6px ${glowColor})` } : undefined
      }
      aria-hidden="true"
    >
      <g transform="rotate(-32 32 32)">
        <path
          d="M12 28 H25 C34 15, 56 17, 58 32 C56 47, 34 49, 25 36 H12 C9 38 5 36 5 33 C5 31 7 30 8 30 C7 29 5 28 5 26 C5 23 9 21 12 28 Z"
          fill="none"
          stroke={filled ? "#FFFFFF" : "#7A7A7A"}
          strokeWidth={filled ? 4.5 : 3.2}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={filled ? undefined : "4 3"}
        />
        <path
          d="M12 28 H26 V36 H12 C9 38 5 36 5 33 C5 31 7 30 8 30 C7 29 5 28 5 26 C5 23 9 21 12 28 Z"
          fill={filled ? "#FFF8EB" : "#2D2D2D"}
          stroke={filled ? "#111111" : "#8C8C8C"}
          strokeWidth={2.4}
        />
        <path
          d="M24 22 C34 15, 56 17, 58 32 C56 47, 34 49, 24 42 C21 38, 21 26, 24 22 Z"
          fill={filled ? sauceColor : "#1F1F1F"}
          stroke={filled ? "#111111" : "#6E6E6E"}
          strokeWidth={2.4}
        />
        {filled && (
          <path
            d="M30 24 C38 20, 48 22, 51 27 C47 25, 37 24, 30 27 Z"
            fill="rgba(255, 255, 255, 0.65)"
          />
        )}
      </g>

      {filled && (
        <g fill={sauceColor} stroke="#111111" strokeWidth={1.5}>
          <path d="M34 50 C34 50, 31 55, 31 57 A3 3 0 0 0 37 57 C37 55, 34 50, 34 50 Z" />
          <circle cx="44" cy="52" r="2.2" />
        </g>
      )}
    </svg>
  )
}

export function MenuSection({ store }: { store?: StoreConfig }) {
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [hovered, setHovered] = useState<Record<string, number>>({})

  return (
    <section id="carta" className="scroll-mt-24 px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="border-t border-line pt-8">
          <p className="eyebrow">
            <span className="text-orange">01</span> / LA CARTA
          </p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-[clamp(2.4rem,7vw,5rem)] leading-[0.9] uppercase">
              TU SABOR. <span className="text-orange">TUS REGLAS.</span>
            </h2>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Todos incluyen 6 piezas y una porción de papas fritas. Toca las
              alitas junto a cada sabor para dar tu puntuación personal.
            </p>
          </div>
        </div>

        <div
          className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2"
          data-tut="flavors"
        >
          {WING_FLAVORS.map((flavor, index) => {
            const score = ratings[flavor.id] ?? 0
            const hoverScore = hovered[flavor.id] ?? 0
            const activeCount = hoverScore > 0 ? hoverScore : score
            const sauce = getSauceColor(flavor.id, flavor.name)
                      const isOut = store?.soldOutIds.includes(flavor.id)


            return (
            
                              <article
                key={flavor.id}
                className={`group relative flex flex-col gap-4 bg-ink p-5 transition-colors hover:bg-ink-2 sm:p-7 ${
                  isOut ? "opacity-55" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-baseline gap-3">
                    <span className="text-[10px] tabular-nums text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3
                      className={`font-display text-xl leading-none uppercase sm:text-2xl ${
                        isOut ? "line-through text-muted" : ""
                      }`}
                    >
                      {flavor.name}
                    </h3>
                  </div>
                  {isOut ? (
                    <span className="shrink-0 rounded-full border border-red-500/50 bg-red-500/15 px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-red-400 uppercase">
                      Agotado
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full border border-line px-3 py-1 font-display text-sm text-orange">
                      S/ {flavor.price}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-muted">
                  {flavor.description}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                  <div
                    className="flex items-center gap-1.5"
                    role="group"
                    aria-label={`Puntúa ${flavor.name}`}
                    onMouseLeave={() =>
                      setHovered((curr) => ({ ...curr, [flavor.id]: 0 }))
                    }
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-label={`Puntuar ${value} de 5`}
                        aria-pressed={score === value}
                        onMouseEnter={() =>
                          setHovered((curr) => ({
                            ...curr,
                            [flavor.id]: value,
                          }))
                        }
                        onClick={() =>
                          setRatings((current) => ({
                            ...current,
                            [flavor.id]:
                              current[flavor.id] === value ? 0 : value,
                          }))
                        }
                        className="group/btn grid h-10 w-10 place-items-center rounded-full transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
                      >
                        <WingBone
                          filled={value <= activeCount}
                          sauceColor={sauce.fill}
                          glowColor={sauce.glow}
                        />
                      </button>
                    ))}
                  </div>
                  <p
                    className="text-[10px] font-bold tracking-[0.16em] uppercase"
                    style={{ color: score > 0 ? sauce.fill : undefined }}
                  >
                    {score > 0
                      ? `Tu puntuación · ${score}/5 🔥`
                      : "Tu puntuación · 1 a 5"}
                  </p>
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-14">
          <div className="flex flex-col gap-2 border-t border-line pt-8 sm:flex-row sm:items-end sm:justify-between">
            <h3 className="font-display text-[clamp(1.7rem,4vw,2.6rem)] leading-none uppercase">
              QUE NO FALTE EL <span className="text-orange">EXTRA</span>
            </h3>
            <p className="text-xs tracking-[0.16em] text-muted uppercase">
              Guarniciones y salsas
            </p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                     
            {EXTRAS.map((extra) => {
              const isOut = store?.soldOutIds.includes(extra.id)
              return (
                <article
                  key={extra.id}
                  className={`flex flex-col gap-2 rounded-xl border border-line bg-ink-2 p-4 transition-colors hover:border-orange/50 ${
                    isOut ? "opacity-55" : ""
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4
                      className={`font-display text-base uppercase ${
                        isOut ? "line-through text-muted" : ""
                      }`}
                    >
                      {extra.name}
                    </h4>
                    {isOut ? (
                      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[9px] font-bold tracking-wider text-red-400 uppercase">
                        Agotado
                      </span>
                    ) : (
                      <span className="text-xs tabular-nums text-orange">
                        S/ {extra.price}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-muted">
                    {extra.description}
                  </p>
                </article>
              )
            })}

          </div>
          <p className="mt-4 text-xs text-muted">
            Precios en soles. Alitas desde {formatSoles(20)}.
          </p>
        </div>
      </div>
    </section>
  )
}
