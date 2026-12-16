import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { fetchStoreConfig } from "#/data/orders.functions"
import type { StoreConfig } from "#/data/orders.server"

import {
  GuideSection,
  HowToDialog,
  HowToHelp,
  type TopicId,
} from "#/components/site/how-to-guide"
import { Marquee } from "#/components/site/marquee"
import { MenuSection } from "#/components/site/menu-section"
import { OrderSection, WhatsAppIcon } from "#/components/site/order-section"
import { Reveal } from "#/components/site/reveal"
import { PHONE_PRIMARY, WHATSAPP_DEFAULT_URL } from "#/data/menu"

export const Route = createFileRoute("/")({ component: Home })

type SectionLink = { href: string; label: string }

const NAV_LINKS: SectionLink[] = [
  { href: "#carta", label: "La carta" },
  { href: "#pedido", label: "Pedir" },
  { href: "#guia", label: "Cómo se usa" },
  { href: "/rastreo", label: "Rastrear pedido" },
]

function Home() {
    const [store, setStore] = useState<StoreConfig>({
    isOpen: true,
    closedMessage: "Cerramos por hoy. ¡Volvemos mañana con más alitas!",
    soldOutIds: [],
  })

   useEffect(() => {
    const sync = () => {
      void fetchStoreConfig().then(setStore).catch(() => {})
    }
    sync()
    const timer = window.setInterval(sync, 10000)
    window.addEventListener("focus", sync)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("focus", sync)
    }
  }, [])
  
  const [guideTopic, setGuideTopic] = useState<TopicId | null>(null)
  return (
    <main className="min-h-screen bg-ink text-cream">
      <Header onHelp={setGuideTopic} />
            {!store.isOpen ? (
        <div className="border-b border-red-500/40 bg-red-500/15 px-4 py-3 text-center text-xs font-bold tracking-[0.12em] text-red-200 uppercase">
          🔴 {store.closedMessage}
        </div>
      ) : null}
      <Hero />
      <Marquee />
           <OrderSection store={store} />
      <MenuSection store={store} />
      <GuideSection />
      <ClosingCta />
      <Footer />
      <MobileBar onHelp={setGuideTopic} />
      {guideTopic ? (
        <HowToDialog
          key={guideTopic}
          initialTopic={guideTopic}
          onClose={() => setGuideTopic(null)}
        />
      ) : null}
    </main>
  )
}

function Header({ onHelp }: { onHelp: (topic: TopicId) => void }) {
  return (
    <header className="relative z-30 border-b border-line" data-tut="header">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 md:py-4">
        <a
          href="#top"
          className="flex items-center gap-3"
          aria-label="ALA TAKE, inicio"
        >
          <img
            src="/images/logo.png"
            alt="ALA TAKE"
            width={507}
            height={595}
            className="h-12 w-auto rounded-md object-contain md:h-14"
          />
        </a>

        <p className="hidden text-[10px] tracking-[0.22em] text-muted uppercase lg:block">
          ALITAS • DELIVERY Y RESERVAS EN CASA
        </p>

              <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Secciones"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase transition hover:text-orange"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href="/rastreo"
            className="inline-flex h-9 items-center rounded-md border border-line bg-ink-2 px-2.5 text-[10px] font-bold tracking-[0.12em] text-cream uppercase transition hover:border-orange hover:text-orange sm:h-10 sm:px-3.5 sm:text-[11px] lg:hidden"
          >
            Rastrear
          </a>
          <HowToHelp
            className="inline-flex h-9 px-2.5 text-[10px] sm:h-10 sm:px-3.5 sm:text-[11px] lg:h-11"
            onOpen={onHelp}
          />
          <a
            href="#pedido"
            className="btn-pop inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-orange px-3 text-[10px] font-bold tracking-[0.14em] text-ink uppercase sm:h-10 sm:px-4 sm:text-[11px]"
          >
            Pedir ahora
          </a>
        </div>

      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="hero-glow" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-10 sm:px-6 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-6 md:pt-12 md:pb-16">
        <div className="hero-copy">
          <p className="hero-item eyebrow">
            <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-orange align-middle" />
            Hechas para chuparse los dedos
          </p>
          <h1 className="hero-item hero-delay-1 mt-4 font-display text-[clamp(3rem,9.2vw,7.2rem)] leading-[0.86] tracking-[-0.01em] uppercase">
            MUCHO SABOR.
            <br />
            <span className="text-orange">CERO EXCUSAS.</span>
          </h1>
          <p className="hero-item hero-delay-2 mt-5 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
            Alitas ahumadas, salsas con personalidad y papas crujientes. Elige
            tu sabor, arma tu antojo y nosotros lo llevamos a tu puerta.
          </p>
          <div className="hero-item hero-delay-3 mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#pedido"
              className="btn-pop inline-flex h-13 items-center justify-center gap-2 rounded-lg bg-orange px-7 text-xs font-bold tracking-[0.18em] text-ink uppercase"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Quiero mis alitas
            </a>
            <a
              href="#carta"
              className="inline-flex h-13 items-center justify-center rounded-lg border border-line px-6 text-xs font-semibold tracking-[0.18em] text-cream uppercase transition hover:border-orange hover:text-orange"
            >
              Ver la carta
            </a>
          </div>
          <div className="hero-item hero-delay-4 mt-7 inline-flex items-center gap-3 rounded-xl border border-line bg-ink-2/60 py-2 pr-5 pl-2">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-orange/15 font-display text-lg text-orange">
              6
            </span>
            <p className="text-[11px] leading-tight tracking-[0.14em] text-muted uppercase">
              6 piezas + papas
              <span className="mt-0.5 block text-base tracking-normal text-cream">
                S/ 20
              </span>
            </p>
          </div>
        </div>

        <div className="hero-visual relative mx-auto w-full max-w-md md:max-w-none">
          <div className="relative overflow-hidden rounded-[1.4rem] border border-line">
            <img
              src="/images/hero.png"
              alt="Bowls de alitas bañadas en distintas salsas con papas fritas"
              width={615}
              height={801}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
            <p className="absolute bottom-4 left-4 rounded-full bg-ink/85 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-cream uppercase backdrop-blur">
              10 sabores · 1 antojo
            </p>
          </div>
          <div className="sticker hero-sticker absolute -top-3 -right-2 grid h-20 w-20 place-items-center rounded-full bg-orange text-center font-display text-[11px] leading-[1.05] tracking-wide text-ink uppercase sm:h-24 sm:w-24 sm:text-xs md:-top-5 md:-right-4">
            <span>
              Pide
              <br />
              ahora
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function ClosingCta() {
  return (
    <section className="px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="relative overflow-hidden rounded-3xl border border-line bg-ink-2 px-5 py-12 text-center sm:px-10 md:py-20">
          <div className="cta-glow" aria-hidden="true" />
          <p className="eyebrow relative">
            <span className="text-orange">03</span> / DEL ANTOJO A TU PUERTA
          </p>
          <h2 className="relative mt-4 font-display text-[clamp(2.4rem,7.5vw,5.6rem)] leading-[0.9] uppercase">
            ¿YA ELEGISTE TU <span className="text-orange">FAVORITA?</span>
          </h2>
          <p className="relative mx-auto mt-5 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Haz tu pedido por WhatsApp al 902 324 344. Confirma los días de
            atención, disponibilidad de sabores y cobertura de delivery antes de
            pedir.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={WHATSAPP_DEFAULT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pop inline-flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-orange px-8 text-xs font-bold tracking-[0.18em] text-ink uppercase sm:w-auto"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Pedir por WhatsApp
            </a>
            <a
              href="#pedido"
              className="inline-flex h-13 w-full items-center justify-center rounded-lg border border-line px-8 text-xs font-semibold tracking-[0.18em] text-cream uppercase transition hover:border-orange hover:text-orange sm:w-auto"
            >
              Armar mi pedido
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-line px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/images/logo.png"
            alt=""
            width={507}
            height={595}
            className="h-10 w-auto rounded object-contain"
          />
          <p className="text-[11px] tracking-[0.18em] text-muted uppercase">
            ALA TAKE · Come rico. · Delivery y reservas en casa
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] tracking-[0.16em] text-muted uppercase">
          <a href="#carta" className="transition hover:text-orange">
            La carta
          </a>
          <a href="#pedido" className="transition hover:text-orange">
            Pedido
          </a>
          <a
            href={`https://wa.me/${PHONE_PRIMARY}`}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-orange"
          >
            WhatsApp 902 324 344
          </a>
        </div>
      </div>
    </footer>
  )
}

function MobileBar({ onHelp }: { onHelp: (topic: TopicId) => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 px-3 py-2 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <HowToHelp className="h-11" onOpen={onHelp} />
        <a
          href="#carta"
          className="inline-flex h-11 flex-1 items-center justify-center rounded-lg border border-line text-[11px] font-semibold tracking-[0.16em] text-cream uppercase"
        >
          Ver carta
        </a>
        <a
          href="#pedido"
          className="inline-flex h-11 flex-[1.4] items-center justify-center gap-2 rounded-lg bg-orange text-[11px] font-bold tracking-[0.16em] text-ink uppercase"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Pedir ahora
        </a>
      </div>
    </div>
  )
}
