import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { formatSoles } from "#/data/menu"
import { trackOrder } from "#/data/orders.functions"

export const Route = createFileRoute("/rastreo")({ component: RastreoPage })

type TrackedOrder = Awaited<ReturnType<typeof trackOrder>>

const STEPS = [
  { key: "pending", title: "1. Pago por verificar", desc: "Revisando tu yapeo o confirmación." },
  { key: "paid", title: "2. En cocina", desc: "Tus alitas se están preparando al momento." },
  { key: "delivered", title: "3. Entregado / Listo", desc: "Pedido completado. ¡Buen provecho!" },
] as const

const FAQS = [
  {
    q: "¿Cuánto demora mi pedido?",
    a: "En Comas y Carabayllo demora entre 30 y 45 min aprox. Apenas validemos tu Yape pasa directo a cocina.",
  },
  {
    q: "¿Cuál es el costo de delivery?",
    a: "Todo Comas y Carabayllo es GRATIS (S/ 0.00). Otros distritos de Lima y Callao tienen tarifa justa desde S/ 3.00 según distancia.",
  },
  {
    q: "¿Cuál es su horario y dirección?",
    a: "Atendemos en Santo Toribio 178, Collique (Comas). Puedes revisar en la portada si la tienda está abierta en vivo.",
  },
  {
    q: "¿Qué hago si me equivoqué en mi dirección o Yape?",
    a: "Usa el botón de WhatsApp de emergencia de abajo para escribirnos directo con tus datos ya cargados.",
  },
]

function RastreoPage() {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [order, setOrder] = useState<TrackedOrder | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [chatReply, setChatReply] = useState<string>(
    "¡Hola! Soy el Asistente Virtual de ALA TAKE 🍗. Consulta tu pedido arriba o toca una pregunta abajo para ayudarte al instante.",
  )

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await trackOrder({ data: { name, phone } })
      setOrder(res)
      if (res) {
        const msg =
          res.status === "pending"
            ? `Hola ${res.customerName}, ya recibimos tu orden ${res.reference}. Estamos verificando tu pago para pasarlo a cocina.`
            : res.status === "paid"
              ? `¡Buenas noticias ${res.customerName}! Tu pedido ${res.reference} ya está EN COCINA preparándose.`
              : `Tu pedido ${res.reference} figura como ENTREGADO. ¡Gracias por pedir en ALA TAKE!`
        setChatReply(msg)
      } else {
        setChatReply(
          "No encontramos un pedido reciente con ese Nombre y Celular. Verifica que estén iguales a cuando hiciste tu compra.",
        )
      }
    } finally {
      setBusy(false)
    }
  }

  const stepIndex =
    order?.status === "delivered" ? 2 : order?.status === "paid" ? 1 : 0

    const msgWa = order
    ? `Hola ALA TAKE, soy ${order.customerName} (${phone}). Necesito ayuda urgente con mi pedido ${order.reference}.`
    : `Hola ALA TAKE, soy ${name || "cliente"} (${phone}). Necesito ayuda con un pedido.`
  const emergencyWa = `https://wa.me` + `/51902324344?text=${encodeURIComponent(msgWa)}`

  return (
    <main className="min-h-screen bg-ink px-4 py-10 text-cream sm:px-6">
      <div className="mx-auto max-w-3xl">
        <a
          href="/"
          className="text-[11px] font-bold tracking-[0.16em] text-muted uppercase hover:text-orange"
        >
          ← Volver a la carta
        </a>

        <p className="eyebrow mt-4">Seguimiento en vivo · Soporte 24/7</p>
        <h1 className="mt-1 font-display text-3xl uppercase sm:text-5xl">
          RASTREA TU PEDIDO
        </h1>
        <p className="mt-2 text-sm text-muted">
          Ingresa el nombre y celular con el que hiciste tu pedido para ver su estado en tiempo real.
        </p>

        <form
          onSubmit={handleSearch}
          className="mt-6 grid gap-3 rounded-2xl border border-line bg-ink-2 p-5 sm:grid-cols-[1fr_1fr_auto]"
        >
          <input
            type="text"
            required
            placeholder="Tu nombre (ej. Juan Pérez)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 rounded-lg border border-line bg-ink px-3.5 text-sm text-cream outline-none focus:border-orange"
          />
          <input
            type="tel"
            required
            placeholder="Tu celular (9 dígitos)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-11 rounded-lg border border-line bg-ink px-3.5 text-sm text-cream outline-none focus:border-orange"
          />
          <button
            type="submit"
            disabled={busy}
            className="h-11 rounded-lg bg-orange px-6 text-xs font-bold tracking-[0.16em] text-ink uppercase disabled:opacity-60"
          >
            {busy ? "Buscando…" : "Buscar"}
          </button>
        </form>

        {order === null ? (
          <div className="mt-5 rounded-2xl border border-orange/40 bg-orange/10 p-4 text-sm text-cream">
            No encontramos ningún pedido con ese nombre y celular. Revisa que los datos coincidan con tu orden.
          </div>
        ) : null}

        {order ? (
          <div className="mt-6 rounded-2xl border border-line bg-ink-2 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div>
                <p className="font-display text-2xl text-orange uppercase">
                  {order.reference}
                </p>
                <p className="text-xs text-muted">
                  Cliente: {order.customerName} ·{" "}
                  {new Date(order.createdAt).toLocaleString("es-PE")}
                </p>
              </div>
              <p className="font-display text-2xl text-cream">
                {formatSoles(order.total)}
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {STEPS.map((st, idx) => {
                const done = idx <= stepIndex
                return (
                  <div
                    key={st.key}
                    className={`rounded-xl border p-4 ${
                      done
                        ? "border-orange bg-orange/15 text-cream"
                        : "border-line bg-ink text-muted opacity-50"
                    }`}
                  >
                    <p className="font-display text-sm uppercase">{st.title}</p>
                    <p className="mt-1 text-xs">{st.desc}</p>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {order.items.map((it) => (
                <span
                  key={it.name}
                  className="rounded-lg border border-line bg-ink px-3 py-1 text-xs text-cream"
                >
                  {it.qty}× {it.name}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <section className="mt-8 rounded-2xl border border-line bg-ink-2 p-5 sm:p-6">
          <p className="eyebrow">Asistente Virtual automático</p>
          <h2 className="mt-1 font-display text-2xl uppercase">
            CENTRO DE AYUDA ALA TAKE
          </h2>

          <div className="mt-4 rounded-xl border border-orange/40 bg-ink p-4 text-sm leading-relaxed text-cream">
            🤖 {chatReply}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {FAQS.map((faq) => (
              <button
                key={faq.q}
                type="button"
                onClick={() => setChatReply(faq.a)}
                className="rounded-full border border-line bg-ink px-3.5 py-2 text-left text-xs text-cream transition hover:border-orange hover:text-orange"
              >
                {faq.q}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-xs text-muted">
              ¿Necesitas cambiar dirección o tuviste un problema urgente?
            </p>
            <a
              href={emergencyWa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-4 text-[11px] font-bold tracking-[0.14em] text-emerald-300 uppercase"
            >
              Hablar por WhatsApp
            </a>
          </div>
        </section>
      </div>
    </main>
  )
}
