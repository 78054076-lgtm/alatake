import type { StoreConfig } from "#/data/orders.server"
import { useHydrated, useNavigate } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"

import {
  HOME_ADDRESS,
  HOME_MAPS_URL,
  MENU,
  PHONE_PRIMARY,
  PHONE_SECONDARY,
  YAPE_HOLDER,
  YAPE_PHONE,
  formatSoles,
} from "#/data/menu"

type Line = { id: string; qty: number }
type Mode = "delivery" | "reserva"
type PayMode = "yape" | "whatsapp"

type DistrictOption = {
  id: string
  name: string
  zone: "Lima Norte" | "Callao" | "Lima Centro" | "Lima Este" | "Lima Sur"
  fee: number
}

const STORE_COORDS = { lat: -11.9186, lng: -77.0378 }

const DISTRICTS: DistrictOption[] = [
  { id: "comas", name: "Comas (Collique, Año Nuevo, La Libertad, Belaunde)", zone: "Lima Norte", fee: 0 },
  { id: "carabayllo", name: "Carabayllo (El Progreso, Torre Blanca, San Pedro)", zone: "Lima Norte", fee: 0 },
  { id: "independencia", name: "Independencia (Tahuantinsuyo, Ermitaño, Payet)", zone: "Lima Norte", fee: 3 },
  { id: "los-olivos", name: "Los Olivos (Pro, Naranjal, Covida, Mercurio)", zone: "Lima Norte", fee: 3 },
  { id: "puente-piedra", name: "Puente Piedra (Zapallal, Copacabana, Shangrilá)", zone: "Lima Norte", fee: 3 },
  { id: "smp", name: "San Martín de Porres (Condevilla, Fiori, Chuquitanta)", zone: "Lima Norte", fee: 4.5 },
  { id: "ancon", name: "Ancón", zone: "Lima Norte", fee: 4.5 },
  { id: "santa-rosa", name: "Santa Rosa", zone: "Lima Norte", fee: 4.5 },
  { id: "ventanilla", name: "Ventanilla", zone: "Callao", fee: 4.5 },
  { id: "mi-peru", name: "Mi Perú", zone: "Callao", fee: 4.5 },
  { id: "callao-cercado", name: "Callao Cercado", zone: "Callao", fee: 6.5 },
  { id: "bellavista", name: "Bellavista", zone: "Callao", fee: 6.5 },
  { id: "carmen-legua", name: "Carmen de la Legua-Reynoso", zone: "Callao", fee: 6.5 },
  { id: "la-perla", name: "La Perla", zone: "Callao", fee: 6.5 },
  { id: "la-punta", name: "La Punta", zone: "Callao", fee: 6.5 },
  { id: "rimac", name: "Rímac (La Florida, Flor de Amancaes)", zone: "Lima Centro", fee: 6.5 },
  { id: "cercado-lima", name: "Cercado de Lima (Barrios Altos, Santa Beatriz)", zone: "Lima Centro", fee: 6.5 },
  { id: "brena", name: "Breña", zone: "Lima Centro", fee: 6.5 },
  { id: "jesus-maria", name: "Jesús María", zone: "Lima Centro", fee: 6.5 },
  { id: "lince", name: "Lince", zone: "Lima Centro", fee: 6.5 },
  { id: "pueblo-libre", name: "Pueblo Libre", zone: "Lima Centro", fee: 6.5 },
  { id: "magdalena", name: "Magdalena del Mar", zone: "Lima Centro", fee: 6.5 },
  { id: "san-miguel", name: "San Miguel (Maranga, Pando)", zone: "Lima Centro", fee: 6.5 },
  { id: "la-victoria", name: "La Victoria (Gamarra, Matute, Santa Catalina)", zone: "Lima Centro", fee: 6.5 },
  { id: "miraflores", name: "Miraflores", zone: "Lima Centro", fee: 8 },
  { id: "san-isidro", name: "San Isidro", zone: "Lima Centro", fee: 8 },
  { id: "san-borja", name: "San Borja", zone: "Lima Centro", fee: 8 },
  { id: "surquillo", name: "Surquillo", zone: "Lima Centro", fee: 8 },
  { id: "surco", name: "Santiago de Surco (Monterrico, Chacarilla)", zone: "Lima Centro", fee: 8 },
  { id: "barranco", name: "Barranco", zone: "Lima Centro", fee: 8 },
  { id: "sjl", name: "San Juan de Lurigancho (Zárate, Canto Grande, Bayóvar)", zone: "Lima Este", fee: 8 },
  { id: "el-agustino", name: "El Agustino", zone: "Lima Este", fee: 8 },
  { id: "santa-anita", name: "Santa Anita", zone: "Lima Este", fee: 8 },
  { id: "san-luis", name: "San Luis", zone: "Lima Este", fee: 8 },
  { id: "ate", name: "Ate (Vitarte, Huaycán, Santa Clara, Salamanca)", zone: "Lima Este", fee: 10 },
  { id: "la-molina", name: "La Molina (Camacho, La Planicie, Musa)", zone: "Lima Este", fee: 10 },
  { id: "chaclacayo", name: "Chaclacayo", zone: "Lima Este", fee: 14 },
  { id: "chosica", name: "Lurigancho-Chosica (Jicamarca, Cajamarquilla, Ñaña)", zone: "Lima Este", fee: 14 },
  { id: "cieneguilla", name: "Cieneguilla", zone: "Lima Este", fee: 14 },
  { id: "chorrillos", name: "Chorrillos (Villa, La Campiña, Matellini)", zone: "Lima Sur", fee: 10 },
  { id: "sjm", name: "San Juan de Miraflores (Pamplona, Ciudad de Dios)", zone: "Lima Sur", fee: 10 },
  { id: "vmt", name: "Villa María del Triunfo (Tablada, José Gálvez)", zone: "Lima Sur", fee: 10 },
  { id: "ves", name: "Villa El Salvador", zone: "Lima Sur", fee: 10 },
  { id: "lurin", name: "Lurín (Km 40, Julio C. Tello)", zone: "Lima Sur", fee: 14 },
  { id: "pachacamac", name: "Pachacámac (Manchay)", zone: "Lima Sur", fee: 14 },
  { id: "punta-hermosa", name: "Punta Hermosa", zone: "Lima Sur", fee: 14 },
  { id: "punta-negra", name: "Punta Negra", zone: "Lima Sur", fee: 14 },
  { id: "san-bartolo", name: "San Bartolo", zone: "Lima Sur", fee: 14 },
  { id: "santa-maria", name: "Santa María del Mar", zone: "Lima Sur", fee: 14 },
  { id: "pucusana", name: "Pucusana", zone: "Lima Sur", fee: 14 },
]

const ZONES = ["Lima Norte", "Callao", "Lima Centro", "Lima Este", "Lima Sur"] as const

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => (v * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const WEEKDAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]
const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "setiembre",
  "octubre",
  "noviembre",
  "diciembre",
]

const pad = (value: number) => String(value).padStart(2, "0")

function dayStart(base: Date, offset: number) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset)
}

function localISO(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parseISO(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1)
}

function formatHumanDate(value: string) {
  if (!value) return ""
  const date = parseISO(value)
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} de ${MONTHS[date.getMonth()]}`
}

function formatHumanTime(value: string) {
  if (!value) return ""
  const [hour, minute] = value.split(":").map(Number)
  const suffix = (hour ?? 0) >= 12 ? "p. m." : "a. m."
  const hour12 = (hour ?? 0) % 12 === 0 ? 12 : (hour ?? 0) % 12
  return `${hour12}:${pad(minute ?? 0)} ${suffix}`
}

export function OrderSection({ store }: { store?: StoreConfig }) {
  const [mode, setMode] = useState<Mode>("delivery")
  const [productId, setProductId] = useState(MENU[0]?.id ?? "")
  const availableMenu = MENU.filter((m) => !store?.soldOutIds.includes(m.id))
  const [qty, setQty] = useState(1)
  const [lines, setLines] = useState<Line[]>([])
  const [name, setName] = useState("")
    const [phone, setPhone] = useState("")
    const [districtId, setDistrictId] = useState("comas")
  const [gpsLink, setGpsLink] = useState("")
  const [gpsBusy, setGpsBusy] = useState(false)
  const [gpsInfo, setGpsInfo] = useState("")

  const selectedDistrict =
    DISTRICTS.find((d) => d.id === districtId) ?? DISTRICTS[0]
  const shippingFee = mode === "delivery" ? selectedDistrict.fee : 0

const [address, setAddress] = useState("")
  const [notes, setNotes] = useState("")
  const [reserveDate, setReserveDate] = useState("")
  const [reserveTime, setReserveTime] = useState("")
  const navigate = useNavigate()

  // Today's date is resolved only after hydration so SSR and client stay identical.
  const hydrated = useHydrated()
  const [mountedAt] = useState(() => new Date())
  const quickDays = hydrated
    ? [0, 1, 2, 3, 4, 5].map((offset) => dayStart(mountedAt, offset))
    : []
  const today = hydrated ? mountedAt : null
  const [status, setStatus] = useState<{
    kind: "error" | "ok"
    text: string
  } | null>(null)
  const [paySheet, setPaySheet] = useState<PayMode | null>(null)
 
  const subtotal = lines.reduce((sum, line) => {
    const item = MENU.find((entry) => entry.id === line.id)
    return sum + (item ? item.price * line.qty : 0)
  }, 0)
  const grandTotal = subtotal + shippingFee
  const count = lines.reduce((sum, line) => sum + line.qty, 0)
  
    function detectGpsLocation() {
    if (!("geolocation" in navigator)) {
      setGpsInfo("Tu navegador no soporta GPS. Elige tu distrito manualmente.")
      return
    }
    setGpsBusy(true)
    setGpsInfo("Calculando distancia desde Collique…")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        const km = haversineKm(
          STORE_COORDS.lat,
          STORE_COORDS.lng,
          latitude,
          longitude,
        )
                       const mapUrl = "https://google.com" + `/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`

        setGpsLink(mapUrl)

        let autoId = "comas"
        if (km <= 6.5) autoId = "comas"
        else if (km <= 11) autoId = "los-olivos"
        else if (km <= 15) autoId = "smp"
        else if (km <= 21) autoId = "cercado-lima"
        else if (km <= 27) autoId = "miraflores"
        else if (km <= 34) autoId = "ate"
        else autoId = "lurin"

        setDistrictId(autoId)
        const found = DISTRICTS.find((d) => d.id === autoId)
        setGpsInfo(
          `📍 Ubicación detectada (${km.toFixed(1)} km) · Tarifa: ${
            found?.fee === 0 ? "GRATIS" : formatSoles(found?.fee ?? 0)
          }`,
        )
        setGpsBusy(false)
      },
      () => {
        setGpsInfo("No se pudo acceder al GPS. Elige tu distrito en la lista.")
        setGpsBusy(false)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }


  function addItem() {  
    
    if (store?.soldOutIds.includes(productId)) {
      setStatus({
        kind: "error",
        text: "Este producto está agotado por hoy. Elige otro sabor.",
      })
      return
    }

    if (!productId) return
    const amount = Math.min(99, Math.max(1, Math.floor(qty) || 1))
    setLines((current) => {
      const existing = current.find((line) => line.id === productId)
      if (existing) {
        return current.map((line) =>
          line.id === productId
            ? { ...line, qty: Math.min(99, line.qty + amount) }
            : line,
        )
      }
      return [...current, { id: productId, qty: amount }]
    })
    setQty(1)
    setStatus(null)
  }

  function changeQty(id: string, delta: number) {
    setLines((current) =>
      current
        .map((line) =>
          line.id === id
            ? { ...line, qty: Math.max(0, line.qty + delta) }
            : line,
        )
        .filter((line) => line.qty > 0),
    )
  }

  function validate() {
    if (lines.length === 0) {
      setStatus({
        kind: "error",
        text: "Añade al menos un producto antes de enviar.",
      })
      return false
    }  
    if (phone.replace(/\D/g, "").length < 9) {
      setStatus({
        kind: "error",
        text: "Escribe tu número de WhatsApp o celular (9 dígitos).",
      })
      return false
    }
    if (name.trim().length < 2) {
      setStatus({
        kind: "error",
        text: "Escribe tu nombre para identificarte.",
      })
      return false
    }
    if (mode === "delivery" && address.trim().length < 6) {
      setStatus({
        kind: "error",
        text: "Completa tu dirección, distrito y referencia de entrega.",
      })
      return false
    }
    if (mode === "reserva" && !reserveDate) {
      setStatus({ kind: "error", text: "Escoge el día de tu reserva en casa." })
      return false
    }
    if (mode === "reserva" && !reserveTime) {
      setStatus({
        kind: "error",
        text: "Escoge la hora a la que te visitamos.",
      })
      return false
    }
    setStatus(null)
    return true
  }

    function buildMessage() {
    const header =
      mode === "delivery"
        ? "¡Hola ALA TAKE! Quiero hacer un pedido con DELIVERY:"
        : "¡Hola ALA TAKE! Quiero RESERVAR EN CASA:"

    const items = lines
      .map((line) => {
        const item = MENU.find((entry) => entry.id === line.id)
        if (!item) return ""
        return `• ${line.qty} × ${item.name} — ${formatSoles(item.price * line.qty)}`
      })
      .filter(Boolean)

    const cleanDistrict = selectedDistrict.name.split(" (")[0]
    const message = [
      header,
      "",
      ...items,
      mode === "delivery"
        ? `• Delivery (${cleanDistrict}): ${shippingFee === 0 ? "GRATIS" : formatSoles(shippingFee)}`
        : null,
      "",
      `TOTAL: ${formatSoles(grandTotal)}`,
      "",
      `Nombre: ${name.trim()}`,
      `Celular / WhatsApp: ${phone.replace(/\D/g, "")}`,
      mode === "delivery" ? `Distrito: ${cleanDistrict}` : null,
      mode === "delivery"
        ? `Dirección: ${address.trim()}`
        : `Casa: ${HOME_ADDRESS}`,
      mode === "delivery" && gpsLink ? `GPS: ${gpsLink}` : null,
      mode === "reserva" ? `Día: ${formatHumanDate(reserveDate)}` : null,
      mode === "reserva" ? `Hora: ${formatHumanTime(reserveTime)}` : null,
      notes.trim() ? `Indicaciones: ${notes.trim()}` : null,
      `PAGO CON YAPE: S/ ${grandTotal.toFixed(2)} al ${YAPE_PHONE}`,
      "",
      "Enviado desde la web de ALA TAKE.",
    ]
      .filter((row) => row !== null)
      .join("\n")

    return { message, total: formatSoles(grandTotal) }
  }

  function validateAndBuild() {
    if (!validate()) return null
    return buildMessage()
  }

  function openWhatsApp() {
    const order = validateAndBuild()
    if (!order) return
    window.open(
      `https://wa.me/${PHONE_PRIMARY}?text=${encodeURIComponent(order.message)}`,
      "_blank",
      "noopener,noreferrer",
    )
    setStatus({
      kind: "ok",
      text: "Abrimos WhatsApp con tu pedido listo. Envíalo para que lo confirmemos.",
    })
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    openWhatsApp()
  }

    function goToPaySheet(payMode: PayMode) {
    if (!validate()) return
    setPaySheet(payMode)
    const cleanDistrict = selectedDistrict.name.split(" (")[0]
    window.sessionStorage.setItem(
      "ala-draft",
      JSON.stringify({
        mode,
        customerName: name.trim(),
        deliveryAddress:
          mode === "delivery"
            ? `${cleanDistrict} — ${address.trim()}`
            : "",
        reservationDate: reserveDate,
        reservationTime: reserveTime,
        notes: [
          `Tel: ${phone.replace(/\D/g, "")}`,
          mode === "delivery"
            ? `Distrito: ${cleanDistrict} (${shippingFee === 0 ? "GRATIS" : formatSoles(shippingFee)})`
            : "",
          gpsLink ? `GPS: ${gpsLink}` : "",
          notes.trim(),
        ]
          .filter(Boolean)
          .join(" · "),
        lines,
        shippingFee,
      }),
    )
    window.sessionStorage.setItem("ala-paymode", payMode)
  }

  function continueToYape() {
    void navigate({ to: "/pago" })
  }

  function continueToWhatsApp() {
    const order = buildMessage()
    setPaySheet(null)
    window.open(
      `https://wa.me/${PHONE_PRIMARY}?text=${encodeURIComponent(order.message)}`,
      "_blank",
      "noopener,noreferrer",
    )
    setStatus({
      kind: "ok",
      text: "Abrimos WhatsApp con tu pedido listo. Solo presiona enviar.",
    })
  }

  const labelClass =
    "flex flex-col gap-2 text-[11px] tracking-[0.16em] text-muted uppercase"
  const inputClass =
    "h-12 w-full rounded-lg border border-line bg-ink-2/70 px-4 text-sm normal-case tracking-normal text-cream outline-none transition focus:border-orange focus:ring-2 focus:ring-orange/30"

  return (
    <>
      {paySheet ? (
        <PaymentDialog
          key={paySheet}
          mode={paySheet}
          total={grandTotal}
          onClose={() => setPaySheet(null)}
          onBack={() => setPaySheet(null)}
          onContinue={paySheet === "yape" ? continueToYape : continueToWhatsApp}
        />
      ) : null}
      <section
        id="pedido"
        className="scroll-mt-24 px-4 py-16 sm:px-6 md:py-24"
        data-tut="pedido"
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-3 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">
                <span className="text-orange">02</span> / PIDE EN LÍNEA
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.4rem)] leading-[0.95] uppercase">
                PIDE ONLINE, PASO A PASO
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted md:text-right">
              Elige tu antojo, revisa el resumen y paga con Yape o al recibir.
              Te acompañamos paso a paso.
            </p>
          </div>
          
          <div className="relative mt-10 overflow-hidden rounded-2xl border border-line bg-ink-2">
            {store && !store.isOpen ? (
              <div className="grid min-h-[340px] place-items-center bg-ink-2/95 p-8 text-center">
                <div className="max-w-md rounded-2xl border border-red-500/40 bg-red-500/10 p-6 sm:p-8">
                  <span className="inline-block rounded-full bg-red-500 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                    Tienda Cerrada
                  </span>
                  <h3 className="mt-4 font-display text-3xl text-cream uppercase">
                    {store.closedMessage}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    En este momento no estamos recibiendo pedidos online. Vuelve pronto para disfrutar tus alitas.
                  </p>
                </div>
              </div>
            ) : null}
            <div className={`grid md:grid-cols-[1.05fr_1fr] ${store && !store.isOpen ? "hidden" : ""}`} data-tut="layout">

              <div className="form-pane flex flex-col gap-7 border-b border-line p-5 sm:p-8 md:border-r md:border-b-0">
                <fieldset>
                  <legend className={labelClass}>
                    ¿Cómo prefieres disfrutar tus alitas?
                  </legend>
                  <div
                    className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-ink-3 p-1.5"
                    data-tut="mode"
                  >
                    {(
                      [
                        ["delivery", "Delivery"],
                        ["reserva", "Reserva en casa"],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={mode === value}
                        onClick={() => setMode(value)}
                        className={`h-11 rounded-lg text-xs font-semibold tracking-[0.14em] uppercase transition ${
                          mode === value
                            ? "bg-orange text-ink"
                            : "text-muted hover:text-cream"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <p className="text-xs leading-relaxed text-muted">
                  <span className="text-[10px] tracking-[0.16em] text-cream">
                    01
                  </span>{" "}
                  {mode === "delivery"
                    ? "Elige un producto y la cantidad."
                    : "Elige tu pedido, el día y la hora."}{" "}
                  <span className="text-[10px] tracking-[0.16em] text-cream">
                    02
                  </span>{" "}
                  Revisa tu pedido.{" "}
                  <span className="text-[10px] tracking-[0.16em] text-cream">
                    03
                  </span>{" "}
                  Envíalo por WhatsApp.
                </p>

                <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                  <label className={labelClass}>
                    Producto
                    <select
                      value={productId}
                      data-tut="product"
                      onChange={(event) => setProductId(event.target.value)}
                      className={inputClass}
                    >
                      
                     {MENU.map((item) => {
  const isOut = store?.soldOutIds.includes(item.id)
  return (
    <option key={item.id} value={item.id} disabled={isOut}>
      {item.category === "extras"
        ? item.name
        : `Alitas · ${item.name}`}{" "}
      — {formatSoles(item.price)}
      {isOut ? " (AGOTADO)" : ""}
    </option>
  )
})}

                    </select>
                  </label>
                  <label className={`${labelClass} sm:w-28`}>
                    Cantidad
                    <input
                      aria-label="Cantidad para añadir"
                      data-tut="qty"
                      type="number"
                      min={1}
                      max={99}
                      value={qty}
                      onChange={(event) =>
                        setQty(
                          Math.min(
                            99,
                            Math.max(1, Number(event.target.value) || 1),
                          ),
                        )
                      }
                      className={inputClass}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={addItem}
                  data-tut="add"
                  className="h-12 rounded-lg bg-cream text-xs font-bold tracking-[0.18em] text-ink uppercase transition hover:bg-orange active:scale-[0.99]"
                >
                  Añadir al pedido
                </button>

                {mode === "reserva" && (
                  <div
                    className="flex flex-col gap-5 border-t border-line pt-6"
                    data-tut="reserve"
                  >
                    <div className="rounded-xl border border-orange/35 bg-orange/10 px-4 py-3">
                      <p className="text-[10px] tracking-[0.18em] text-muted uppercase">
                        Tu casa
                      </p>
                      <a
                        href={HOME_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-cream underline-offset-4 hover:text-orange hover:underline"
                      >
                        {HOME_ADDRESS}
                        <PinIcon className="h-3.5 w-3.5 text-orange" />
                      </a>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted">
                        Vamos a tu casa con todo listo. Solo escoge el día y la
                        hora.
                      </p>
                    </div>

                    <fieldset>
                      <legend className={labelClass}>¿Qué día?</legend>
                      <input
                        type="date"
                        aria-label="Día de la reserva"
                        data-tut="date"
                        min={today ? localISO(today) : undefined}
                        value={reserveDate}
                        onChange={(event) => {
                          setReserveDate(event.target.value)
                          setStatus(null)
                        }}
                        className={`${inputClass} mt-3`}
                      />
                      <div
                        className="mt-3 flex flex-wrap gap-2"
                        data-tut="quickdays"
                      >
                        {quickDays.map((date, offset) => {
                          const value = localISO(date)
                          const active = reserveDate === value
                          return (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                setReserveDate(value)
                                setStatus(null)
                              }}
                              className={`rounded-full border px-3 py-2 text-[10px] font-semibold tracking-[0.12em] uppercase transition ${
                                active
                                  ? "border-orange bg-orange text-ink"
                                  : "border-line text-muted hover:border-orange hover:text-cream"
                              }`}
                            >
                              {offset === 0
                                ? "Hoy"
                                : offset === 1
                                  ? "Mañana"
                                  : `${WEEKDAYS[date.getDay()]} ${date.getDate()}`}
                            </button>
                          )
                        })}
                      </div>
                    </fieldset>

                    <label className={labelClass}>
                      ¿A qué hora?
                      <select
                        data-tut="time"
                        value={reserveTime}
                        onChange={(event) => {
                          setReserveTime(event.target.value)
                          setStatus(null)
                        }}
                        className={inputClass}
                      >
                        <option value="">Elige una hora</option>
                        {[
                          "12:00",
                          "12:30",
                          "13:00",
                          "13:30",
                          "14:00",
                          "14:30",
                          "15:00",
                          "18:00",
                          "18:30",
                          "19:00",
                          "19:30",
                          "20:00",
                          "20:30",
                          "21:00",
                        ].map((time) => (
                          <option key={time} value={time}>
                            {formatHumanTime(time)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </div>

              <div
                className="flex flex-col gap-6 p-5 sm:p-8"
                data-tut="summary"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-xl uppercase">
                      Tu pedido
                    </h3>
                    <span className="text-[10px] tracking-[0.16em] text-muted uppercase">
                      {count} {count === 1 ? "ítem" : "ítems"}
                    </span>
                  </div>

                  <ul className="mt-4 divide-y divide-line border-t border-line">
                    {lines.length === 0 && (
                      <li className="py-5 text-sm text-muted">
                        Aún no has añadido productos.
                      </li>
                    )}
                    {lines.map((line) => {
                      const item = MENU.find((entry) => entry.id === line.id)
                      if (!item) return null
                      return (
                        <li
                          key={line.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold tracking-wide">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted">
                              {formatSoles(item.price)} c/u
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center rounded-full border border-line">
                              <button
                                type="button"
                                aria-label={`Quitar una unidad de ${item.name}`}
                                onClick={() => changeQty(line.id, -1)}
                                className="grid h-8 w-8 place-items-center rounded-full text-muted hover:text-orange"
                              >
                                −
                              </button>
                              <span className="min-w-6 text-center text-sm tabular-nums">
                                {line.qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Añadir una unidad de ${item.name}`}
                                onClick={() => changeQty(line.id, 1)}
                                className="grid h-8 w-8 place-items-center rounded-full text-muted hover:text-orange"
                              >
                                +
                              </button>
                            </div>
                            <span className="w-16 text-right text-sm tabular-nums text-cream">
                              {formatSoles(item.price * line.qty)}
                            </span>
                          </div>
                        </li>
                      )
                    })}
                  </ul>

                  <p
                    aria-live="polite"
                    className="flex items-baseline justify-between border-t border-line pt-4 text-sm"
                  >
                    <span className="text-muted">Subtotal</span>
                    <span className="font-display text-2xl text-orange tabular-nums">
                      {formatSoles(subtotal)}
                    </span>
                  </p>
                  {mode === "reserva" ? (
                    <dl className="mt-4 grid gap-2 rounded-xl border border-line bg-ink-3/50 p-4 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <dt className="text-muted">Casa</dt>
                        <dd className="max-w-[65%] text-right text-cream">
                          <a
                            href={HOME_MAPS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline-offset-4 hover:text-orange hover:underline"
                          >
                            {HOME_ADDRESS}
                          </a>
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Día</dt>
                        <dd
                          className={reserveDate ? "text-cream" : "text-orange"}
                        >
                          {reserveDate
                            ? formatHumanDate(reserveDate)
                            : "Escoge un día"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Hora</dt>
                        <dd
                          className={reserveTime ? "text-cream" : "text-orange"}
                        >
                          {reserveTime
                            ? formatHumanTime(reserveTime)
                            : "Escoge una hora"}
                        </dd>
                      </div>
                    </dl>
                  ) : null}
                  {subtotal > 0 ? (
                    <p className="mt-3 rounded-lg border border-orange/30 bg-orange/10 px-3 py-2 text-[11px] leading-relaxed text-cream">
                      Si pagas con Yape:{" "}
                      <strong>{formatSoles(subtotal)}</strong> al{" "}
                      <strong>{YAPE_PHONE}</strong> ({YAPE_HOLDER}). Si
                      prefieres, pagas al recibir.
                    </p>
                  ) : null}
                  <p className="mt-3 text-[11px] leading-relaxed text-muted">
                    {mode === "reserva"
                      ? "Confirmaremos por WhatsApp la disponibilidad del día y hora, y el pago. La reserva no queda confirmada al llenar esta página."
                      : "Delivery no incluido. Confirmaremos por WhatsApp la cobertura, disponibilidad, costo de envío y pago. El pedido no queda confirmado al llenar esta página."}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={submit}
              className="grid gap-4 border-t border-line bg-ink-3/40 p-5 sm:p-8 md:grid-cols-2"
            >
              <label className={labelClass}>
                Tu nombre
                <input
                  name="nombre"
                  data-tut="name"
                  required
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={inputClass}
                />
              </label>
                          <label className={labelClass}>
              Tu WhatsApp / Celular
              <input
                name="telefono"
                type="tel"
                required
                autoComplete="tel"
                placeholder="Ej. 987 654 321"
                maxLength={15}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={inputClass}
              />
            </label>
                            {mode === "delivery" ? (
                <>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] tracking-[0.16em] text-muted uppercase">
                        Distrito de entrega (50 distritos Lima y Callao)
                      </span>
                      <button
                        type="button"
                        disabled={gpsBusy}
                        onClick={detectGpsLocation}
                        className="rounded-lg border border-orange/60 bg-orange/15 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-orange uppercase hover:bg-orange hover:text-ink"
                      >
                        {gpsBusy ? "Ubicando…" : "📍 Usar mi ubicación GPS"}
                      </button>
                    </div>
                    <select
                      value={districtId}
                      onChange={(e) => setDistrictId(e.target.value)}
                      className={inputClass}
                    >
                      {ZONES.map((zone) => (
                        <optgroup key={zone} label={`── ${zone} ──`}>
                          {DISTRICTS.filter((d) => d.zone === zone).map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} —{" "}
                              {d.fee === 0 ? "GRATIS" : `+${formatSoles(d.fee)}`}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    {gpsInfo ? (
                      <p className="text-xs text-emerald-400">{gpsInfo}</p>
                    ) : null}
                  </div>
                  <label className={`${labelClass} md:col-span-2`}>
                    Dirección exacta y referencia
                    <input
                      name="direccion"
                      data-tut="address"
                      required
                      autoComplete="street-address"
                      maxLength={240}
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      className={inputClass}
                    />
                  </label>
                </>
              ) : (
                <div className={labelClass}>
                  Dirección de la reserva
                  <div className="flex h-12 items-center gap-2 rounded-lg border border-line bg-ink-2/40 px-4 text-sm normal-case tracking-normal text-cream">
                    <PinIcon className="h-4 w-4 shrink-0 text-orange" />
                    <span className="truncate">{HOME_ADDRESS}</span>
                  </div>
                </div>
              )}
              <label className={`${labelClass} md:col-span-2`}>
                Indicaciones adicionales (opcional)
                <textarea
                  name="notas"
                  data-tut="notes"
                  maxLength={500}
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="min-h-20 w-full resize-y rounded-lg border border-line bg-ink-2/70 px-4 py-3 text-sm normal-case tracking-normal text-cream outline-none transition focus:border-orange focus:ring-2 focus:ring-orange/30"
                />
              </label>
              <div className="flex flex-col gap-4 md:col-span-2">
                <div className="rounded-xl border border-orange/40 bg-orange/10 p-4">
                  <p className="text-[10px] tracking-[0.18em] text-orange uppercase">
                    Paso 3 · Cómo pagar
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-cream">
                    Elige una opción. No hay recargos y no necesitas crear
                    cuenta.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToPaySheet("yape")}
                  data-tut="yape"
                  className="flex min-h-14 w-full items-center gap-3 rounded-lg bg-[#7b2ee0] px-5 py-3 text-left shadow-[0_10px_30px_-14px_#7b2ee0] transition hover:brightness-110 active:scale-[0.99]"
                >
                  <YapeIcon className="h-6 w-6 shrink-0 text-white" />
                  <span className="flex-1">
                    <span className="block text-sm font-bold tracking-wide text-white uppercase">
                      Pagar con Yape
                    </span>
                    <span className="block text-[11px] normal-case text-white/80">
                      Un paso a la vez, con tu monto listo
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-white">
                    →
                  </span>
                </button>
                <button
                  type="submit"
                  data-tut="whatsapp"
                  className="flex min-h-14 w-full items-center gap-3 rounded-lg border border-line bg-ink-2 px-5 py-3 text-left transition hover:border-orange active:scale-[0.99]"
                >
                  <WhatsAppIcon className="h-6 w-6 shrink-0 text-emerald-400" />
                  <span className="flex-1">
                    <span className="block text-sm font-bold tracking-wide text-cream uppercase">
                      Enviar pedido por WhatsApp
                    </span>
                    <span className="block text-[11px] normal-case text-muted">
                      {mode === "delivery"
                        ? "Pagas al recibir o coordinamos con calma"
                        : "Coordinamos el pago juntos"}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    →
                  </span>
                </button>
                <p
                  role="status"
                  aria-live="polite"
                  className={`mt-3 min-h-5 text-xs ${
                    status?.kind === "error" ? "text-orange" : "text-cream"
                  }`}
                >
                  {status?.text ?? ""}
                </p>
              </div>
            </form>
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <p className="text-sm text-muted">
              ¿Prefieres pedir con ayuda? Escríbenos por WhatsApp:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                [PHONE_PRIMARY, `WhatsApp: 902 324 344`],
                [PHONE_SECONDARY, `WhatsApp: 923 593 100`],
              ].map(([phone, label]) => (
                <a
                  key={phone}
                  href={`https://wa.me/${phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-xs font-semibold tracking-wide text-cream transition hover:border-orange hover:text-orange"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function PaymentDialog({
  mode,
  total,
  onBack,
  onContinue,
  onClose,
}: {
  mode: PayMode
  total: number
  onBack: () => void
  onContinue: () => void
  onClose: () => void
}) {
  const yape = mode === "yape"
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pago-titulo"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-line bg-ink-2 p-6 pb-8 sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-[10px] tracking-[0.18em] text-muted uppercase">
            Paso 4 · Pago
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-cream"
          >
            ✕
          </button>
        </div>
        <h3
          id="pago-titulo"
          className="mt-2 font-display text-[clamp(1.8rem,7vw,2.4rem)] leading-none uppercase"
        >
          {yape ? "Pagar con" : "Pedir por"}{" "}
          <span className={yape ? "text-[#b48bff]" : "text-emerald-400"}>
            {yape ? "Yape" : "WhatsApp"}
          </span>
        </h3>

        <p className="mt-4 text-[10px] tracking-[0.18em] text-muted uppercase">
          Monto para yapear
        </p>
        <p className="font-display text-5xl leading-none text-orange tabular-nums">
          {formatSoles(total)}
        </p>

        {yape ? (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-xl border border-line bg-ink-3/60 p-4 text-center sm:flex-row sm:text-left">
            <div className="shrink-0 rounded-lg bg-white p-2">
              <BigQr />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.18em] text-muted uppercase">
                Número de Yape
              </p>
              <p className="font-display text-2xl tracking-wide tabular-nums">
                {YAPE_PHONE}
              </p>
              <p className="text-xs text-muted">A nombre de {YAPE_HOLDER}</p>
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-line bg-ink-3/60 p-4 text-sm leading-relaxed text-cream">
            Se abre tu WhatsApp con el pedido ya escrito. Solo presionas{" "}
            <strong>Enviar</strong> y nosotros te confirmamos el pago.
          </p>
        )}

        {yape ? (
          <ol className="mt-5 space-y-3">
            {[
              ["Abre tu app Yape", "Toca la opción Yapear."],
              ["Escanea este QR", "O escribe el número de arriba."],
              ["Pon el monto exacto", `${formatSoles(total)} y confirmas.`],
              ["Sube tu captura", "Toma una foto de tu yapeo."],
            ].map(([title, detail], index) => (
              <li key={title} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-orange text-xs font-bold text-ink">
                  {index + 1}
                </span>
                <p className="text-sm text-cream">
                  {title}
                  <span className="block text-xs text-muted">{detail}</span>
                </p>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="mt-6 grid gap-2">
          {yape ? (
            <a
              href="yape://"
              className="inline-flex h-13 items-center justify-center rounded-lg bg-[#7b2ee0] text-xs font-bold tracking-[0.16em] text-white uppercase sm:hidden"
            >
              Abrir mi Yape
            </a>
          ) : null}
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex h-14 items-center justify-center rounded-lg bg-orange px-6 text-sm font-bold tracking-[0.14em] text-ink uppercase"
          >
            {yape ? "Ya yapeé · Continuar" : "Abrir WhatsApp con mi pedido"}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-line text-[11px] font-semibold tracking-[0.16em] text-cream uppercase"
          >
            ← Volver a mi pedido
          </button>
        </div>
      </div>
    </div>
  )
}

function BigQr() {
  return (
    <img
      src="/images/yape-qr.png"
      alt="QR para yapear"
      className="block h-[96px] w-[96px] object-contain"
    />
  )
}

export function YapeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <path d="M10.5 18.5h3" />
      <path d="m9 8 3 3 3-3M12 11v4" />
    </svg>
  )
}

export function PinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  )
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.13c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.35c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.17 8.21Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  )
}
