import { createFileRoute, useHydrated } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { MENU, formatSoles } from "#/data/menu"

import {
  deleteOrder,
  fetchStoreConfig,
  getOrders,
  loginOwner,
  logoutOwner,
  setOrderStatus,
  updateStoreConfig,
} from "#/data/orders.functions"

type Order = Awaited<ReturnType<typeof getOrders>>[number]

export const Route = createFileRoute("/pedidos")({ component: OrdersPage })
function playBell() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    ;[880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, now + i * 0.16)
      gain.gain.setValueAtTime(0.25, now + i * 0.16)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.65)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.16)
      osc.stop(now + i * 0.16 + 0.7)
    })
  } catch {
    // Ignore autoplay restriction
  }
}

const STATUS_LABEL: Record<Order["status"], string> = {
  pending: "Por verificar",
  paid: "Pagado",
  delivered: "Entregado",
}

function OrdersPage() {
  const hydrated = useHydrated()
  const [orders, setOrders] = useState<Order[]>([])
  const [pin, setPin] = useState("")
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [openReceipt, setOpenReceipt] = useState<Order | null>(null)

  const [session, setSession] = useState(0)
 
  const [soundOn, setSoundOn] = useState(false)
    const [filter, setFilter] = useState<"all" | "pending" | "paid" | "delivered">("all")
  const [search, setSearch] = useState("")
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [ticketModal, setTicketModal] = useState<string | null>(null)
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
    const [storeOpen, setStoreOpen] = useState(true)
  const [closedMsg, setClosedMsg] = useState("Cerramos por hoy. ¡Volvemos mañana con más alitas!")
  const [soldOutIds, setSoldOutIds] = useState<string[]>([])
  const [showStock, setShowStock] = useState(false)
  const [savingConfig, setSavingConfig] = useState(false)
  const prevCount = useRef<number | null>(null)
  useEffect(() => {
    if (prevCount.current !== null && orders.length > prevCount.current && soundOn) {
      const ctx = new AudioContext()
      const osc = ctx.createOscillator()
      osc.frequency.value = 880
      osc.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.35)
    }
    prevCount.current = orders.length
  }, [orders.length, soundOn])
  useEffect(() => {
    if (!authed) return
    const id = setInterval(() => void load(), 15000)
    return () => clearInterval(id)
  }, [authed])

  const savedPin = () =>
    typeof window !== "undefined"
      ? (window.sessionStorage.getItem("ala-pin") ?? undefined)
      : undefined

  async function load() {
    try {
      const rows = await getOrders({ data: { pin: savedPin() } })
      setOrders(rows)
      const cfg = await fetchStoreConfig()
      setStoreOpen(cfg.isOpen)
      setClosedMsg(cfg.closedMessage)
      setSoldOutIds(cfg.soldOutIds)
      setAuthed(true)
    } catch {
      setAuthed(false)
    }
  }

  useEffect(() => {
    let active = true
    getOrders({ data: { pin: savedPin() } })
      .then((rows) => {
        if (!active) return
        setOrders(rows)
        setAuthed(true)
      })
      .catch(() => {
        if (active) setAuthed(false)
      })
    return () => {
      active = false
    }
  }, [session])

  async function signIn(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const result = await loginOwner({ data: { pin } })
      if (!result.ok) {
        setError("Clave incorrecta.")
        return
      }
      window.sessionStorage.setItem("ala-pin", result.pin)
      setPin("")
      setAuthed(true)
      setSession((value) => value + 1)
      await load()
    } catch {
      setError("No pudimos validar la clave. Intenta otra vez.")
    } finally {
      setBusy(false)
    }
  }

   async function changeStatus(
    order: Order,
    status: "pending" | "paid" | "delivered",
  ) {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status } : o)),
    )
    try {
      await setOrderStatus({ data: { id: order.id, status, pin: savedPin() } })
    } finally {
      void load()
    }
  }

  async function handleDelete(order: Order) {
    setOrders((prev) => prev.filter((o) => o.id !== order.id))
    try {
      await deleteOrder({ data: { id: order.id, pin: savedPin() } })
    } finally {
      void load()
    }
  }

    function copyTicket(order: Order) {
  const lines = [
    `🍗 COMANDA ALA TAKE · ${order.reference}`,
    `Cliente: ${order.customerName}`,
    order.mode === "delivery"
      ? `Delivery: ${order.deliveryAddress ?? ""}`
      : `Reserva: ${order.reservationDate ?? ""} ${order.reservationTime ?? ""}`,
    order.notes ? `Notas: ${order.notes}` : "",
    "---",
    ...order.items.map((it) => `• ${it.qty}x ${it.name}`),
    `TOTAL: S/ ${order.total.toFixed(2)} (${order.payment})`,
  ]
    .filter(Boolean)
    .join("\n")

  setTicketModal(lines)
  setCopiedId(order.id)
  window.setTimeout(() => setCopiedId(null), 2500)
  try {
    void navigator.clipboard.writeText(lines)
  } catch {
    // El modal permite copiar o enviar directo por WhatsApp
  }
  
 async function toggleStore(nextOpen: boolean, nextSoldOut = soldOutIds, nextMsg = closedMsg) {
    setSavingConfig(true)
    setStoreOpen(nextOpen)
    setSoldOutIds(nextSoldOut)
    await updateStoreConfig({
                  data: { isOpen: nextOpen, closedMessage: nextMsg, soldOutIds: nextSoldOut, pin: savedPin() },
    })
    setSavingConfig(false)
  }
  
    function exportCsv() {
    const headers = ["Codigo", "Fecha", "Cliente", "Modalidad", "Total", "Pago", "Estado", "Notas"]
    const lines = orders.map((o) =>
      [
        o.reference,
        new Date(o.createdAt).toLocaleString("es-PE"),
        `"${o.customerName}"`,
        o.mode,
        o.total,
        o.payment,
        o.status,
        `"${(o.notes ?? "").replaceAll('"', "'")}"`,
      ].join(","),
    )
    const blob = new Blob(["\uFEFF" + [headers.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `ventas-alatake-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  if (!hydrated || authed === null) {
    return <main className="min-h-screen bg-ink" />
  }

  if (!authed) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-4 py-16">
        <form
          onSubmit={signIn}
          className="w-full max-w-sm rounded-2xl border border-line bg-ink-2 p-6 sm:p-8"
        >
          <p className="eyebrow">Área del negocio</p>
          <h1 className="mt-2 font-display text-3xl uppercase">
            Pedidos ALA TAKE
          </h1>
          <p className="mt-2 text-sm text-muted">
            Ingresa solo para el equipo. Aquí ves los pedidos, los yapeos y las
            capturas.
          </p>
          <label className="mt-6 flex flex-col gap-2 text-[11px] tracking-[0.16em] text-muted uppercase">
            Clave
            <input
              type="password"
              required
              autoComplete="current-password"
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              className="h-12 rounded-lg border border-line bg-ink px-4 text-sm text-cream outline-none focus:border-orange"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-lg bg-orange text-xs font-bold tracking-[0.18em] text-ink uppercase disabled:opacity-60"
          >
            {busy ? "Entrando…" : "Entrar"}
          </button>
          {error ? <p className="mt-3 text-xs text-orange">{error}</p> : null}
          <a
            href="/"
            className="mt-5 block text-center text-[11px] tracking-[0.16em] text-muted uppercase hover:text-cream"
          >
            Volver a la web
          </a>
        </form>
      </main>
    )
  }
   
  function exportCsv() {
    const headers = ["Codigo", "Fecha", "Cliente", "Modalidad", "Total", "Pago", "Estado", "Notas"]
    const lines = orders.map((o) =>
      [
        o.reference,
        new Date(o.createdAt).toLocaleString("es-PE"),
        `"${o.customerName}"`,
        o.mode,
        o.total,
        o.payment,
        o.status,
        `"${(o.notes ?? "").replaceAll('"', "'")}"`,
      ].join(","),
    )
    const blob = new Blob(["\uFEFF" + [headers.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `ventas-alatake-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

   const pending = orders.filter((order) => order.status === "pending").length
  const todayStr = new Date().toLocaleDateString("es-PE")
  const todayOrders = orders.filter(
    (o) => new Date(o.createdAt).toLocaleDateString("es-PE") === todayStr,
  )
  const todaySales = todayOrders.reduce((acc, o) => acc + o.total, 0)
  const yapeSales = todayOrders
    .filter((o) => o.payment === "yape")
    .reduce((acc, o) => acc + o.total, 0)

  const dishCounts = new Map<string, number>()
  for (const o of orders) {
    for (const item of o.items) {
      dishCounts.set(item.name, (dishCounts.get(item.name) ?? 0) + item.qty)
    }
  }
  const topDishes = [...dishCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)

  const filtered = orders.filter((order) => {
    if (filter !== "all" && order.status !== filter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      order.reference.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      (order.notes ?? "").toLowerCase().includes(q)
    )
  })

  return (
    <main className="min-h-screen bg-ink px-4 py-8 sm:px-6">
      {ticketModal ? (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
    <div className="w-full max-w-md rounded-2xl border border-orange/50 bg-ink-2 p-5 text-cream">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg text-orange uppercase">
          Comanda lista para cocina
        </p>
        <button
          type="button"
          onClick={() => setTicketModal(null)}
          className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:text-cream"
        >
          ✕ Cerrar
        </button>
      </div>
      <textarea
        readOnly
        rows={9}
        value={ticketModal}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-3 w-full rounded-xl border border-line bg-ink p-3 font-mono text-xs text-cream outline-none"
      />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={(e) => {
            const box = e.currentTarget.parentElement?.previousElementSibling as HTMLTextAreaElement | null
            if (box) {
              box.focus()
              box.select()
              document.execCommand("copy")
            }
          }}
          className="h-10 rounded-lg bg-orange text-[11px] font-bold tracking-[0.14em] text-ink uppercase"
        >
          Copiar texto
        </button>
        <a
                             href={"https://wa.me" + "/?text=" + encodeURIComponent(ticketModal)
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-emerald-400/50 bg-emerald-500/15 text-[11px] font-bold tracking-[0.14em] text-emerald-300 uppercase"
        >
          Mandar a WhatsApp
        </a>
      </div>
    </div>
  </div>
) : null}
            <div className="mx-auto max-w-5xl">

             <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow">Área del negocio</p>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="font-display text-3xl uppercase sm:text-4xl">
                PEDIDOS
              </h1>
              <span className="rounded-full border border-line bg-ink-2 px-3 py-1 text-xs text-muted">
                {orders.length} pedidos · {pending} por verificar
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSoundOn((prev) => {
                  const next = !prev
                  if (next) playBell()
                  return next
                })
              }}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-[10px] font-bold tracking-[0.14em] whitespace-nowrap uppercase transition ${
                soundOn
                  ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                  : "border-orange bg-orange/15 text-orange"
              }`}
            >
              {soundOn ? "🔔 Timbre ON" : "🔕 Timbre"}
            </button>
            <button
              type="button"
              onClick={() => setShowStock((s) => !s)}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-[10px] font-bold tracking-[0.14em] whitespace-nowrap uppercase transition ${
                showStock
                  ? "border-orange bg-orange text-ink"
                  : "border-orange/60 bg-orange/10 text-orange hover:bg-orange/20"
              }`}
            >
              ⚙️ Tienda y Stock
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-ink-2 px-3.5 text-[10px] font-bold tracking-[0.14em] whitespace-nowrap text-cream uppercase transition hover:border-orange"
            >
              📥 Excel
            </button>
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex h-9 shrink-0 items-center rounded-lg border border-line bg-ink-2 px-3.5 text-[10px] font-bold tracking-[0.14em] whitespace-nowrap text-cream uppercase transition hover:border-orange"
            >
              Actualizar
            </button>
            <button
              type="button"
              onClick={async () => {
                await logoutOwner()
                                window.sessionStorage.removeItem("ala-pin")
                setAuthed(false)
              }}
              className="inline-flex h-9 shrink-0 items-center rounded-lg border border-line px-3.5 text-[10px] font-bold tracking-[0.14em] whitespace-nowrap text-muted uppercase transition hover:border-red-400 hover:text-red-300"
            >
              Salir
            </button>
          </div>
        </div>

                {showStock ? (
          <div className="mt-5 rounded-2xl border border-orange/40 bg-ink-2 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="font-display text-lg uppercase">Estado de la tienda</p>
                <p className="text-xs text-muted">
                  Si cierras la tienda, los clientes verán un aviso y no podrán enviar pedidos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void toggleStore(!storeOpen)}
                className={`h-11 rounded-lg px-5 text-xs font-bold tracking-[0.16em] uppercase ${
                  storeOpen
                    ? "bg-emerald-500 text-ink"
                    : "bg-red-500 text-white"
                }`}
              >
                {storeOpen ? "🟢 TIENDA ABIERTA" : "🔴 TIENDA CERRADA"}
              </button>
            </div>
            <div className="mt-4">
              <p className="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">
                Toca un plato para marcarlo como AGOTADO / DISPONIBLE:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {MENU.map((item) => {
                  const isOut = soldOutIds.includes(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        const next = isOut
                          ? soldOutIds.filter((id) => id !== item.id)
                          : [...soldOutIds, item.id]
                        void toggleStore(storeOpen, next)
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        isOut
                          ? "border-red-500/60 bg-red-500/15 text-red-300 line-through"
                          : "border-line bg-ink text-cream hover:border-orange"
                      }`}
                    >
                      {item.name} {isOut ? "(AGOTADO)" : "✓"}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-line bg-ink-2 p-4">
            <p className="text-[10px] tracking-[0.16em] text-muted uppercase">Caja hoy</p>
            <p className="mt-1 font-display text-2xl text-orange">{formatSoles(todaySales)}</p>
            <p className="mt-0.5 text-[11px] text-muted">Yape: {formatSoles(yapeSales)}</p>
          </div>
          <div className="rounded-2xl border border-line bg-ink-2 p-4">
            <p className="text-[10px] tracking-[0.16em] text-muted uppercase">Pedidos hoy</p>
            <p className="mt-1 font-display text-2xl text-cream">{todayOrders.length}</p>
            <p className="mt-0.5 text-[11px] text-muted">Total: {orders.length}</p>
          </div>
          <div className="rounded-2xl border border-line bg-ink-2 p-4">
            <p className="text-[10px] tracking-[0.16em] text-muted uppercase">Por verificar</p>
            <p className="mt-1 font-display text-2xl text-orange">{pending}</p>
            <p className="mt-0.5 text-[11px] text-muted">Pendientes Yape</p>
          </div>
          <div className="rounded-2xl border border-line bg-ink-2 p-4">
            <p className="text-[10px] tracking-[0.16em] text-muted uppercase">Top más pedido</p>
            {topDishes.length > 0 ? (
              <ul className="mt-1 space-y-0.5 text-[11px] text-cream">
                {topDishes.map(([dish, count]) => (
                  <li key={dish} className="truncate">
                    <span className="font-bold text-orange">{count}×</span> {dish}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-muted">Sin ventas aún</p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", "Todos"],
                ["pending", "Por verificar"],
                ["paid", "En cocina"],
                ["delivered", "Entregados"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full border px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] uppercase transition ${
                  filter === key
                    ? "border-orange bg-orange text-ink"
                    : "border-line text-muted hover:text-cream"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="search"
            placeholder="Buscar cliente, teléfono o código…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-lg border border-line bg-ink-2 px-3 text-xs text-cream outline-none focus:border-orange sm:w-64"
          />
        </div>
        
        {orders.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-line bg-ink-2 p-8 text-center text-sm text-muted">
            Aún no hay pedidos. Los pedidos de la web aparecen aquí.
          </p>
        ) : (
          <ul className="mt-6 space-y-3">
            {orders.map((order) => (
              <li
                key={order.id}
                className="rounded-2xl border border-line bg-ink-2 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg uppercase">
                      {order.reference}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(order.createdAt).toLocaleString("es-PE")} ·{" "}
                      {order.mode === "delivery"
                        ? "Delivery"
                        : "Reserva en casa"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.14em] uppercase ${
                        order.status === "pending"
                          ? "bg-orange/20 text-orange"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {STATUS_LABEL[order.status]}
                    </span>
                    <span className="font-display text-xl text-cream">
                      {formatSoles(order.total)}
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-2">
                  <p>
                    Cliente:{" "}
                    <span className="text-cream">{order.customerName}</span>
                  </p>
                  <p>
                    Pago:{" "}
                    <span className="text-cream">
                      {order.payment === "yape" ? "Yape" : "Coordinar"}
                    </span>
                  </p>
                  {order.mode === "delivery" ? (
                    <p className="sm:col-span-2">
                      Dirección:{" "}
                      <span className="text-cream">
                        {order.deliveryAddress}
                      </span>
                    </p>
                  ) : (
                    <p className="sm:col-span-2">
                      Visita:{" "}
                      <span className="text-cream">
                        {order.reservationDate} {order.reservationTime}
                      </span>
                    </p>
                  )}
                  {order.notes ? (
                    <p className="sm:col-span-2">Indicaciones: {order.notes}</p>
                  ) : null}
                </div>

                <ul className="mt-3 flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <li
                      key={item.name}
                      className="rounded-lg border border-line px-2 py-1 text-[11px] text-cream"
                    >
                      {item.qty}× {item.name}
                    </li>
                  ))}
                </ul>

               <div className="mt-4 flex flex-wrap gap-2">
  {order.receiptData ? (
    <button
      type="button"
      onClick={() => setOpenReceipt(order)}
      className="inline-flex h-9 items-center rounded-lg bg-cream px-3 text-[10px] font-bold tracking-[0.14em] text-ink uppercase"
    >
      Ver captura de Yape
    </button>
  ) : null}
   {order.notes?.match(/9\d{8}/) ? (
    <a
         href={`https://wa.me` + `/51${order.notes.match(/9\d{8}/)?.[0]}?text=${encodeURIComponent(`¡Hola ${order.customerName}! Confirmamos tu pedido ${order.reference} de ALA TAKE.`)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-9 items-center rounded-lg bg-emerald-500/20 px-3 text-[10px] font-bold tracking-[0.14em] text-emerald-300 uppercase"
    >
      WhatsApp cliente
    </a>
  ) : null}
  <button
    type="button"
    onClick={() => copyKitchenTicket(order)}
    className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[10px] font-bold tracking-[0.14em] text-cream uppercase hover:border-orange"
  >
    {copiedId === order.id ? "✓ Copiado" : "Copiar comanda"}
  </button>
  {order.status === "pending" ? (
    <button
      type="button"
      disabled={busy}
      onClick={() => void changeStatus(order, "paid")}
      className="inline-flex h-9 items-center rounded-lg border border-orange px-3 text-[10px] font-bold tracking-[0.14em] text-orange uppercase"
    >
      Pasar a cocina
    </button>
  ) : null}
  {order.status === "paid" ? (
    <button
      type="button"
      disabled={busy}
      onClick={() => void changeStatus(order, "delivered")}
      className="inline-flex h-9 items-center rounded-lg border border-sky-400/60 px-3 text-[10px] font-bold tracking-[0.14em] text-sky-300 uppercase"
    >
      Marcar entregado
    </button>
  ) : null}
  {order.status !== "pending" ? (
    <button
      type="button"
      disabled={busy}
      onClick={() => void changeStatus(order, "pending")}
      className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[10px] font-bold tracking-[0.14em] text-muted uppercase"
    >
      Volver a pendiente
    </button>
  ) : null}
                                         <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirmDeleteId !== order.id) {
                          setConfirmDeleteId(order.id)
                          return
                        }
                        setConfirmDeleteId(null)
                        void handleDelete(order)
                      }}
                      className={`inline-flex h-9 items-center rounded-lg border px-3 text-[10px] font-bold tracking-[0.14em] uppercase transition ${
                        confirmDeleteId === order.id
                          ? "border-red-500 bg-red-500 text-white"
                          : "border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500 hover:text-white"
                      }`}
                    >
                      {confirmDeleteId === order.id ? "¿Confirmar?" : "Borrar"}
                    </button>

</div>
            
              </li>
            ))}
          </ul>
        )}
      </div>

      {openReceipt ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4"
          role="dialog"
          aria-label="Captura del yapeo"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-auto rounded-2xl bg-ink-2 p-4">
            <div className="flex items-center justify-between">
              <p className="font-display uppercase">{openReceipt.reference}</p>
              <button
                type="button"
                onClick={() => setOpenReceipt(null)}
                className="h-9 w-9 rounded-lg border border-line text-cream"
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            <img
              src={openReceipt.receiptData ?? ""}
              alt={`Captura del yapeo del pedido ${openReceipt.reference}`}
              className="mt-3 w-full rounded-xl"
            />
            <p className="mt-2 text-center text-xs text-muted">
              {formatSoles(openReceipt.total)} ·{" "}
              {openReceipt.receiptName ?? "captura"}
            </p>
          </div>
        </div>
      ) : null}
    </main>
  )
}
