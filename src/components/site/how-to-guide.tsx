import { useHydrated } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"

import { YapeIcon } from "#/components/site/order-section"
import {
  HOME_ADDRESS,
  HOME_MAPS_URL,
  PHONE_PRIMARY,
  PHONE_SECONDARY,
  YAPE_HOLDER,
  YAPE_PHONE,
} from "#/data/menu"

export type TopicId = "delivery" | "reserva" | "yape" | "whatsapp" | "carta"

type Topic = {
  id: TopicId
  label: string
  emoji: string
  title: string
  intro: string
  steps: { title: string; detail: string }[]
  tip: string
  cta: { label: string; href: string }
}

export const TOPICS: Topic[] = [
  {
    id: "delivery",
    label: "Delivery",
    emoji: "🛵",
    title: "Pedir delivery",
    intro: "Te llevamos tus alitas hasta la puerta de tu casa o trabajo.",
    steps: [
      {
        title: "Elige Delivery",
        detail:
          "En la sección Pedir, el botón naranja de la izquierda dice Delivery.",
      },
      {
        title: "Escoge tus alitas",
        detail:
          "Elige un sabor, la porción y toca Añadir. Puedes poner varias cosas.",
      },
      {
        title: "Escribe tu nombre y dirección",
        detail:
          "Tu dirección con distrito y una referencia (por ejemplo: portón negro).",
      },
      {
        title: "Toca Enviar pedido por WhatsApp",
        detail:
          "Se abre tu WhatsApp con todo escrito. Solo tocas el botón verde de enviar.",
      },
    ],
    tip: "El delivery se paga aparte y depende de tu zona. Te confirmamos el costo por WhatsApp antes de mandar el pedido.",
    cta: { label: "Hacer mi pedido", href: "#pedido" },
  },
  {
    id: "reserva",
    label: "Reserva en casa",
    emoji: "🏠",
    title: "Reservar en casa",
    intro: `Nos visitas en ${HOME_ADDRESS} con tus alitas listas para tu día y hora.`,
    steps: [
      {
        title: "Elige Reserva en casa",
        detail: "En la sección Pedir, toca el botón que dice Reserva en casa.",
      },
      {
        title: "Toca el día que quieres venir",
        detail: "Aparecen los próximos 6 días en botones grandes. Elige uno.",
      },
      {
        title: "Elige la hora",
        detail: "Toca la lista de horas y selecciona la que te acomode.",
      },
      {
        title: "Escoge tus alitas",
        detail: "Elige el sabor y la porción, y toca Añadir.",
      },
      {
        title: "Revisa el resumen y envía",
        detail:
          "Verás tu día, hora y total. Toca Enviar pedido por WhatsApp y envía el mensaje.",
      },
    ],
    tip: `La casa está en ${HOME_ADDRESS}. Te confirmamos la disponibilidad por WhatsApp.`,
    cta: { label: "Reservar mi visita", href: "#pedido" },
  },
  {
    id: "yape",
    label: "Pagar con Yape",
    emoji: "💜",
    title: "Pagar con Yape",
    intro: `No hay recargos. Yapeas ${YAPE_PHONE} (${YAPE_HOLDER}) y nos mandas la foto de tu yapeo.`,
    steps: [
      {
        title: "Arma tu pedido",
        detail: "Elige delivery o reserva, tus alitas y escribe tu nombre.",
      },
      {
        title: "Toca Pagar con Yape",
        detail: "Sale una ventana grande con el monto exacto y un código QR.",
      },
      {
        title: "Abre tu app Yape",
        detail: "Toca Yapear y escanea el QR, como cuando pagas en una tienda.",
      },
      {
        title: "Si el QR no funciona",
        detail: `En Yapear escribe el número ${YAPE_PHONE} y el monto que te mostramos.`,
      },
      {
        title: "Toca Ya yapeé",
        detail:
          "Sube la foto de tu yapeo y listo. Nosotros revisamos y te confirmamos.",
      },
    ],
    tip: "¿No pudiste subir la foto? No te preocupes: envía tu pedido igual y nos avisas por WhatsApp.",
    cta: { label: "Empezar mi pedido", href: "#pedido" },
  },
  {
    id: "whatsapp",
    label: "Por WhatsApp",
    emoji: "💬",
    title: "Pedir por WhatsApp",
    intro:
      "Si prefieres hablar con una persona, te atendemos como en la tienda.",
    steps: [
      {
        title: "Toca Enviar pedido por WhatsApp",
        detail: "Después de armar tu pedido, usas el botón blanco.",
      },
      {
        title: "Toca el botón verde de enviar",
        detail: "El mensaje ya viene escrito con tus alitas y tu dirección.",
      },
      {
        title: "Espera nuestra respuesta",
        detail: "Te confirmamos el total, el envío y cómo pagar, sin apuros.",
      },
    ],
    tip: "También puedes llamarnos o escribirnos: te ayudamos paso a paso.",
    cta: { label: "Escribirnos ahora", href: `https://wa.me/${PHONE_PRIMARY}` },
  },
  {
    id: "carta",
    label: "La carta",
    emoji: "🍗",
    title: "Ver la carta y los precios",
    intro: "Todos nuestros sabores, porciones y extras con su precio.",
    steps: [
      {
        title: "Toca La carta",
        detail: "Está en el menú de arriba de la página, sin registrarte.",
      },
      {
        title: "Mira los sabores",
        detail: "Cada alita muestra su foto, su nombre y su precio en soles.",
      },
      {
        title: "Añade a tu pedido",
        detail: "Elige el producto y toca Pedir para ir directo al formulario.",
      },
    ],
    tip: "Las alitas junto a cada sabor te permiten darle tu puntuación personal.",
    cta: { label: "Ver toda la carta", href: "#carta" },
  },
]

type HelpOpener = (topic: TopicId) => void

export function HowToHelp({
  className = "",
  topic = "delivery",
  onOpen,
}: {
  className?: string
  /** Jumps straight to one topic instead of the first one. */
  topic?: TopicId
  /**
   * Lets a page share one guide dialog between several buttons. Without it the
   * button opens its own dialog.
   */
  onOpen?: HelpOpener
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const shared = Boolean(onOpen)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (onOpen) onOpen(topic)
          else setOpen(true)
        }}
        aria-haspopup="dialog"
        className={`inline-flex items-center gap-2 rounded-full border border-orange/60 bg-ink-2 px-3 text-[10px] font-bold tracking-[0.14em] text-cream uppercase transition hover:bg-orange hover:text-ink ${className}`}
      >
        <span aria-hidden="true" className="text-sm leading-none">
          ?
        </span>
        <span className="hidden sm:inline">Cómo se usa</span>
        <span className="sm:hidden">Ayuda</span>
      </button>
      {open && !shared ? (
        <HowToDialog initialTopic={topic} onClose={() => setOpen(false)} />
      ) : null}
    </>
  )
}

export function HowToDialog({
  onClose,
  initialTopic = "delivery",
}: {
  onClose: () => void
  initialTopic?: TopicId
}) {
  const [topicId, setTopicId] = useState<TopicId>(initialTopic)
  const topic = TOPICS.find((item) => item.id === topicId) ?? TOPICS[0]

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/80 sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guia-titulo"
        className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-line bg-ink-2 pb-6 sm:max-h-[90vh] sm:rounded-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-ink-2/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-[10px] tracking-[0.18em] text-orange uppercase">
              Guía completa
            </p>
            <h2
              id="guia-titulo"
              className="mt-1 font-display text-2xl leading-none uppercase"
            >
              ¿Cómo se usa?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar la guía"
            autoFocus
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line text-lg text-cream transition hover:border-orange hover:text-orange"
          >
            ✕
          </button>
        </div>

        <div className="px-5 pt-5 sm:px-7">
          <p className="text-sm leading-relaxed text-muted">
            Toca lo que quieres hacer y te lo explicamos paso a paso, en
            palabras simples, sin apuros. Puedes volver aquí cuando quieras.
          </p>

          <button
            type="button"
            onClick={() => setTopicId("delivery")}
            className="mt-4 flex w-full items-center gap-3 rounded-xl border border-orange/50 bg-orange/10 p-4 text-left transition hover:border-orange"
          >
            <span aria-hidden="true" className="text-2xl">
              🚀
            </span>
            <span className="flex-1 text-sm leading-snug text-cream">
              <strong className="block text-[15px] text-cream">
                ¿Es tu primera vez? Empieza aquí
              </strong>
              Te mostramos cómo pedir en 4 pasos, sin registrarte.
            </span>
            <span aria-hidden="true" className="text-orange">
              →
            </span>
          </button>

          <p className="mt-5 text-[10px] tracking-[0.18em] text-muted uppercase">
            O elige lo que quieres hacer
          </p>

          <div
            role="tablist"
            aria-label="Guías disponibles"
            className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {TOPICS.map((item) => {
              const active = item.id === topicId
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTopicId(item.id)}
                  className={`flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    active
                      ? "border-orange bg-orange text-ink"
                      : "border-line bg-ink-3/60 text-cream hover:border-orange/60"
                  }`}
                >
                  <span aria-hidden="true" className="text-lg">
                    {item.emoji}
                  </span>
                  <span className="leading-tight">{item.label}</span>
                </button>
              )
            })}
          </div>

          <div key={topic.id} className="mt-6">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-orange/15 text-2xl"
              >
                {topic.emoji}
              </span>
              <div>
                <h3 className="font-display text-2xl leading-none uppercase">
                  {topic.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/90">
                  {topic.intro}
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-3">
              {topic.steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex gap-3 rounded-xl border border-line bg-ink-3/40 p-4"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange font-display text-lg text-ink">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold text-cream">
                      {step.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {topic.id === "yape" ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#7b2ee0]/50 bg-[#7b2ee0]/10 p-3">
                <div className="grid h-[68px] w-[68px] shrink-0 place-items-center rounded-lg bg-white p-1.5">
                  <YapeQr />
                </div>
                <div className="min-w-0 text-sm">
                  <p className="flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-[#c9b0ff] uppercase">
                    <YapeIcon className="h-3.5 w-3.5" /> Yape
                  </p>
                  <p className="font-display text-lg tracking-wide tabular-nums text-cream">
                    {YAPE_PHONE}
                  </p>
                  <p className="text-xs text-muted">
                    A nombre de {YAPE_HOLDER}. En la página de pago el QR sale
                    más grande, con tu monto listo.
                  </p>
                </div>
              </div>
            ) : null}

            {topic.id === "reserva" ? (
              <a
                href={HOME_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-3/40 p-4 text-sm text-cream"
              >
                <span>
                  <span className="block text-[10px] tracking-[0.18em] text-muted uppercase">
                    Nuestra casa
                  </span>
                  {HOME_ADDRESS}
                </span>
                <span className="shrink-0 rounded-lg border border-line px-3 py-2 text-[10px] font-bold tracking-[0.14em] uppercase">
                  Ver mapa
                </span>
              </a>
            ) : null}

            {topic.id === "whatsapp" ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {[PHONE_PRIMARY, PHONE_SECONDARY].map((phone) => (
                  <a
                    key={phone}
                    href={`https://wa.me/${phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center rounded-xl border border-line bg-ink-3/40 text-sm font-semibold text-cream transition hover:border-orange hover:text-orange"
                  >
                    Escribir al {phone.replace(/^51/, "")}
                  </a>
                ))}
              </div>
            ) : null}

            <p className="mt-4 rounded-xl border border-orange/30 bg-orange/10 p-4 text-sm leading-relaxed text-cream">
              <strong className="text-orange">Consejo: </strong>
              {topic.tip}
            </p>

            <div className="mt-5 grid gap-2">
              <a
                href={topic.cta.href}
                target={
                  topic.cta.href.startsWith("http") ? "_blank" : undefined
                }
                rel={
                  topic.cta.href.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                onClick={() => {
                  onClose()
                  if (topic.cta.href.startsWith("#")) {
                    setTimeout(() => {
                      document
                        .querySelector(topic.cta.href)
                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }, 60)
                  }
                }}
                className="inline-flex h-14 items-center justify-center rounded-lg bg-orange px-6 text-sm font-bold tracking-[0.14em] text-ink uppercase"
              >
                {topic.cta.label}
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-line text-[11px] font-semibold tracking-[0.16em] text-cream uppercase"
              >
                Cerrar la guía
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function GuideSection() {
  const [openTopic, setOpenTopic] = useState<TopicId | null>(null)
  return (
    <>
      <section id="guia" className="scroll-mt-24 px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-7xl border-t border-line pt-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">
                <span className="text-orange">04</span> / SIN COMPLICACIONES
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.4rem)] leading-[0.95] uppercase">
                ¿CÓMO SE USA? TE LO EXPLICAMOS
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted md:text-right">
              Cinco guías cortas, en palabras simples. Toca la que necesitas y
              te mostramos cada paso, con el QR de Yape y el mapa de la casa.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setOpenTopic(topic.id)}
                className="group flex flex-col rounded-2xl border border-line bg-ink-2 p-5 text-left transition hover:border-orange/60"
              >
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 place-items-center rounded-xl bg-orange/15 text-xl"
                >
                  {topic.emoji}
                </span>
                <h3 className="mt-3 font-display text-xl uppercase">
                  {topic.title}
                </h3>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">
                  {topic.intro}
                </p>
                <p className="mt-3 text-[11px] tracking-[0.14em] text-orange uppercase">
                  Ver la guía paso a paso →
                </p>
              </button>
            ))}
            <div className="flex flex-col justify-between rounded-2xl border border-orange/40 bg-orange/10 p-5">
              <div>
                <h3 className="font-display text-xl uppercase">
                  ¿Te ayudamos?
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-cream">
                  Si algo te confunde, te lo explicamos por WhatsApp con calma y
                  en palabras simples.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <HowToHelp
                  className="h-11 px-4"
                  onOpen={() => setOpenTopic("delivery")}
                />
                <a
                  href={`https://wa.me/${PHONE_PRIMARY}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-orange px-4 text-[10px] font-bold tracking-[0.14em] text-ink uppercase"
                >
                  Escribirnos
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      {openTopic ? (
        <HowToDialog
          key={openTopic}
          initialTopic={openTopic}
          onClose={() => setOpenTopic(null)}
        />
      ) : null}
    </>
  )
}

function YapeQr() {
  return (
    <img
      src="/images/yape-qr.png"
      alt="Código QR para yapear"
      className="block h-[56px] w-[56px] object-contain"
    />
  )
}

