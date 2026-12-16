import { createFileRoute } from "@tanstack/react-router"
import { useHydrated } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"

import { HowToHelp } from "#/components/site/how-to-guide"
import { WhatsAppIcon } from "#/components/site/order-section"
import {
  HOME_ADDRESS,
  HOME_MAPS_URL,
  MENU,
  PHONE_PRIMARY,
  YAPE_HOLDER,
  YAPE_PHONE,
  formatSoles,
} from "#/data/menu"
import { submitOrder } from "#/data/orders.functions"

export const Route = createFileRoute("/pago")({ component: PayPage })

type Draft = {
  shippingFee?: number
  mode: "delivery" | "reserva"
  customerName: string
  deliveryAddress: string
  reservationDate: string
  reservationTime: string
  notes: string
  lines: { id: string; qty: number }[]
}

function readDraft(): Draft | null {
  try {
    const raw = window.sessionStorage.getItem("ala-draft")
    if (!raw) return null
    return JSON.parse(raw) as Draft
  } catch {
    return null
  }
}

function PayPage() {
  const hydrated = useHydrated()
  const [draft] = useState<Draft | null>(() =>
    typeof window === "undefined" ? null : readDraft(),
  )
  const [viaWhatsApp] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.sessionStorage.getItem("ala-paymode") === "whatsapp",
  )
  const [receipt, setReceipt] = useState<{
    name: string
    type: string
    data: string
  } | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{
    kind: "error" | "ok"
    text: string
  } | null>(null)
  const [done, setDone] = useState<{
    reference: string
    message: string
  } | null>(null)

   const shippingFee = draft?.mode === "delivery" ? (draft.shippingFee ?? 0) : 0
  const baseItems =
    draft?.lines.flatMap((line) => {
      const item = MENU.find((entry) => entry.id === line.id)
      return item
        ? [{ ...item, qty: line.qty, total: item.price * line.qty }]
        : []
    }) ?? []
  const items =
    shippingFee > 0
      ? [
          ...baseItems,
          {
            id: "delivery-fee",
            name: "Delivery",
            price: shippingFee,
            qty: 1,
            total: shippingFee,
            category: "extras" as const,
            description: "Costo de envío",
          },
        ]
      : baseItems
  const total = items.reduce((sum, item) => sum + item.total, 0)

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setMessage({
        kind: "error",
        text: "Sube una foto del yapeo (JPG o PNG).",
      })
      return
    }
    setBusy(true)
    try {
      const compressed = await compressImage(file)
      setReceipt(compressed)
      setMessage(null)
    } catch {
      setMessage({
        kind: "error",
        text: "No pudimos leer la foto. Intenta otra.",
      })
    } finally {
      setBusy(false)
    }
  }

  async function finish(payment: "yape" | "coordinado") {
    if (!draft) return
    if (payment === "yape" && !viaWhatsApp && !receipt) {
      setMessage({
        kind: "error",
        text: "Sube la foto de tu yapeo para continuar.",
      })
      return
    }
    setBusy(true)
    try {
      const result = await submitOrder({
        data: {
          mode: draft.mode,
          customerName: draft.customerName,
          deliveryAddress:
            draft.mode === "delivery" ? draft.deliveryAddress : null,
          reservationDate:
            draft.mode === "reserva" ? draft.reservationDate : null,
          reservationTime:
            draft.mode === "reserva" ? draft.reservationTime : null,
          notes: draft.notes || null,
          items: items.map(({ name, qty, price, total }) => ({
            name,
            qty,
            price,
            total,
          })),
          total,
          payment,
          receiptName: payment === "yape" ? (receipt?.name ?? null) : null,
          receiptType: payment === "yape" ? (receipt?.type ?? null) : null,
          receiptData: payment === "yape" ? (receipt?.data ?? null) : null,
        },
      })
      const text = [
        `¡Hola ALA TAKE! Acabo de enviar mi pedido ${result.reference}.`,
        `Monto: ${formatSoles(total)} · Pago: ${payment === "yape" ? "Yape" : "coordinar"}`,
        "Te envío mi comprobante por aquí.",
      ].join("\n")
      setDone({
        reference: result.reference,
        message: text,
      })
      window.sessionStorage.removeItem("ala-draft")
      window.sessionStorage.removeItem("ala-paymode")
    } catch {
      setMessage({
        kind: "error",
        text: "No pudimos registrar tu pedido. Revisa tu conexión e intenta de nuevo.",
      })
    } finally {
      setBusy(false)
    }
  }

  if (!hydrated) return <main className="min-h-screen bg-ink" />

  if (done) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-line bg-ink-2 p-6 text-center sm:p-8">
          <p className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange/15 text-2xl text-orange">
            ✓
          </p>
          <h1 className="mt-4 font-display text-3xl uppercase">
            Pedido recibido
          </h1>
          <p className="mt-2 text-sm text-muted">
            {viaWhatsApp
              ? "Guardamos tu pedido. Si quieres, avísanos por WhatsApp para confirmarlo más rápido."
              : "Tu pedido quedó registrado. Revisaremos tu yapeo y te confirmamos por WhatsApp."}
          </p>
          <p className="mt-4 rounded-lg border border-line px-4 py-3 text-xs tracking-[0.16em] text-muted uppercase">
            Pedido <span className="text-cream">{done.reference}</span>
          </p>
          <a
            href={`https://wa.me/${PHONE_PRIMARY}?text=${encodeURIComponent(done.message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-13 w-full items-center justify-center gap-2 rounded-lg bg-orange px-6 text-xs font-bold tracking-[0.16em] text-ink uppercase"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {viaWhatsApp
              ? "Avisar por WhatsApp"
              : "Avisar por WhatsApp (opcional)"}
          </a>
          <a
            href="/"
            className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-lg border border-line text-[11px] font-semibold tracking-[0.16em] text-cream uppercase"
          >
            Volver a la carta
          </a>
        </div>
      </main>
    )
  }

  if (!draft || items.length === 0) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-line bg-ink-2 p-6 text-center">
          <h1 className="font-display text-2xl uppercase">Aún no hay pedido</h1>
          <p className="mt-2 text-sm text-muted">
            Arma tu pedido en la página principal para pagar con Yape.
          </p>
          <a
            href="/#pedido"
            className="mt-5 inline-flex h-12 items-center justify-center rounded-lg bg-orange px-6 text-xs font-bold tracking-[0.16em] text-ink uppercase"
          >
            Armar mi pedido
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-ink px-4 py-8 pb-24 sm:px-6 sm:py-12 sm:pb-24">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <a
            href="/#pedido"
            className="text-[11px] tracking-[0.18em] text-muted uppercase"
          >
            ← Volver al pedido
          </a>
          <HowToHelp className="h-9" />
        </div>
        <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3rem)] leading-none uppercase">
          Paga con <span className="text-orange">Yape</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          Sin recargos ni comisiones. Escanea el QR o yapea al número y sube tu
          captura.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-[auto_1fr]">
          <div className="rounded-2xl border border-line bg-white p-3">
            <img src="/images/yape-qr.png" alt="Código QR de Yape ALA TAKE" className="h-[200px] w-[200px] rounded-lg object-contain" />

          </div>
          <div className="rounded-2xl border border-line bg-ink-2 p-5">
            <p className="text-[10px] tracking-[0.18em] text-muted uppercase">
              Yapea este monto
            </p>
            <p className="mt-1 font-display text-4xl text-orange tabular-nums">
              {formatSoles(total)}
            </p>
            <p className="mt-3 text-xs text-muted">Al número</p>
            <p className="font-display text-2xl tracking-wide tabular-nums">
              {YAPE_PHONE}
            </p>
            <p className="mt-1 text-xs text-muted">A nombre de {YAPE_HOLDER}</p>
            <button
              type="button"
              onClick={() =>
                navigator.clipboard?.writeText(YAPE_PHONE.replaceAll(" ", ""))
              }
              className="mt-3 inline-flex h-9 items-center rounded-lg border border-line px-3 text-[10px] font-bold tracking-[0.16em] uppercase hover:border-orange hover:text-orange"
            >
              Copiar número
            </button>
          </div>
        </div>

        <section className="mt-4 rounded-2xl border border-line bg-ink-2 p-5">
          <h2 className="font-display text-xl uppercase">Tu pedido</h2>
          <ul className="mt-3 divide-y divide-line border-t border-line">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex justify-between gap-3 py-2 text-sm"
              >
                <span className="text-cream">
                  {item.qty} × {item.name}
                </span>
                <span className="tabular-nums text-muted">
                  {formatSoles(item.total)}
                </span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-line pt-3 text-sm">
            <span className="text-muted">Total</span>
            <span className="font-display text-xl text-orange">
              {formatSoles(total)}
            </span>
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            {draft.mode === "delivery"
              ? `Delivery a: ${draft.deliveryAddress}`
              : `Reserva en casa: ${HOME_ADDRESS}`}
            {draft.mode === "reserva" && draft.reservationDate
              ? ` · ${draft.reservationDate} ${draft.reservationTime}`
              : ""}
          </p>
        </section>

        <section className="mt-4 rounded-2xl border border-line bg-ink-2 p-5">
          <h2 className="font-display text-xl uppercase">
            Sube tu captura del yapeo
          </h2>
          <label className="mt-3 flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted transition hover:border-orange hover:text-cream">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
            {receipt ? "Cambiar foto" : "Tomar foto o elegir imagen"}
          </label>
          {receipt ? (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-line p-3">
              <img
                src={receipt.data}
                alt="Captura del yapeo"
                className="h-16 w-16 rounded-lg object-cover"
              />
              <p className="truncate text-xs text-muted">{receipt.name}</p>
            </div>
          ) : null}
          <button
            type="button"
            disabled={busy}
            onClick={() => void finish("yape")}
            className="mt-4 inline-flex h-14 w-full items-center justify-center rounded-lg bg-orange text-sm font-bold tracking-[0.14em] text-ink uppercase disabled:opacity-60"
          >
            {busy ? "Enviando…" : "Ya yapeé · Enviar pedido"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void finish("coordinado")}
            className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-lg border border-line text-[11px] font-semibold tracking-[0.16em] text-cream uppercase"
          >
            No pude subir la foto · enviar igual
          </button>
          <a
            href={HOME_MAPS_URL}
            className="mt-3 block text-center text-[11px] text-muted underline-offset-4 hover:text-orange hover:underline sm:hidden"
          >
            Ver ubicación de la reserva
          </a>
          {message ? (
            <p
              role="status"
              className={`mt-3 text-xs ${message.kind === "error" ? "text-orange" : "text-cream"}`}
            >
              {message.text}
            </p>
          ) : null}
        </section>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-2xl gap-2">
          <a
            href="/#pedido"
            className="inline-flex h-12 flex-1 items-center justify-center rounded-lg border border-line text-[11px] font-semibold tracking-[0.14em] text-cream uppercase"
          >
            ← Mi pedido
          </a>
          <button
            type="button"
            disabled={busy}
            onClick={() => void finish("yape")}
            className="inline-flex h-12 flex-[1.6] items-center justify-center rounded-lg bg-orange px-4 text-[11px] font-bold tracking-[0.14em] text-ink uppercase disabled:opacity-60"
          >
            {busy ? "Enviando…" : receipt ? "Enviar pedido ✓" : "Ya yapeé ✓"}
          </button>
        </div>
      </nav>
    </main>
  )
}

function QrImage({ value }: { value: string }) {
  const hydrated = useHydrated()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!hydrated || !canvasRef.current) return
    let active = true
    void import("qrcode")
      .then((qrcode) =>
        qrcode.toCanvas(canvasRef.current, value, { width: 240, margin: 1 }),
      )
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [hydrated, value])
  return (
    <div className="relative h-[200px] w-[200px]">
      <canvas
        ref={canvasRef}
        width={240}
        height={240}
        aria-label="Código QR de Yape"
        className="h-[200px] w-[200px]"
      />
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-3 text-center text-xs text-neutral-600">
          Escanea o yapea al número de al lado.
        </p>
      ) : null}
    </div>
  )
}

/** Downscales a receipt photo in the browser so it fits comfortably in storage. */
export async function compressImage(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image()
    element.onload = () => resolve(element)
    element.onerror = () => reject(new Error("image"))
    element.src = dataUrl
  })
  const max = 1100
  const scale = Math.min(1, max / Math.max(image.width, image.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height)
  return {
    name: file.name || "captura.jpg",
    type: "image/jpeg",
    data: canvas.toDataURL("image/jpeg", 0.75),
  }
}
