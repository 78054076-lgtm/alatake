import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"
import { MENU } from "#/data/menu"

import {
  type NewOrder,
  type StoreConfig,
  createOrder,
  endOwnerSession,
  findOrderPublic,
  getStoreConfig,
  isOwnerSession,
  listOrders,
  removeOrder,
  saveStoreConfig,
  startOwnerSession,
  updateOrderStatus,
} from "#/data/orders.server.ts"

const orderSchema = z.object({
  mode: z.enum(["delivery", "reserva"]),
  customerName: z.string().trim().min(2).max(80),
  deliveryAddress: z.string().trim().max(240).nullable(),
  reservationDate: z.string().trim().max(20).nullable(),
  reservationTime: z.string().trim().max(10).nullable(),
  notes: z.string().trim().max(500).nullable(),
  items: z
    .array(
      z.object({
        name: z.string().max(80),
        qty: z.number().int().min(1).max(99),
        price: z.number().min(0).max(999),
        total: z.number().min(0).max(99999),
      }),
    )
    .min(1)
    .max(40),
  total: z.number().min(0).max(99999),
  payment: z.enum(["yape", "coordinado"]),
  receiptName: z.string().max(200).nullable(),
  receiptType: z.string().max(60).nullable(),
  receiptData: z.string().max(2_600_000).nullable(),
})

export const submitOrder = createServerFn({ method: "POST" })
  .validator(orderSchema)
  .handler(async ({ data }) => {
    const cfg = await getStoreConfig()
    if (!cfg.isOpen) {
      throw new Error(cfg.closedMessage)
    }
    const soldOutNames = new Set(
      MENU.filter((m) => cfg.soldOutIds.includes(m.id)).map((m) => m.name),
    )
    const blocked = data.items.find((i) => soldOutNames.has(i.name))
    if (blocked) {
      throw new Error(`Lo sentimos, "${blocked.name}" se acaba de agotar.`)
    }
    const order = data as NewOrder
    const row = await createOrder(order)
    if (!row) throw new Error("No se pudo registrar el pedido")
    return row
  })

async function checkAuth(pin?: string) {
  if (await isOwnerSession()) return true
  const expected = process.env.ADMIN_TOKEN?.trim()
  return Boolean(expected && pin && pin.trim() === expected)
}

export const loginOwner = createServerFn({ method: "POST" })
  .validator(z.object({ pin: z.string().min(4).max(32) }))
  .handler(async ({ data }) => {
    const ok = await startOwnerSession(data.pin)
    if (!ok) return { ok: false as const }
    return { ok: true as const, pin: data.pin.trim() }
  })

export const logoutOwner = createServerFn({ method: "POST" }).handler(
  async () => {
    await endOwnerSession()
    return { ok: true as const }
  },
)

export const getOrders = createServerFn({ method: "GET" })
  .validator(z.object({ pin: z.string().optional() }).optional())
  .handler(async ({ data }) => {
    if (!(await checkAuth(data?.pin))) throw new Error("No autorizado")
    return listOrders()
  })

export const setOrderStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.number().int(),
      status: z.enum(["pending", "paid", "delivered"]),
      pin: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    if (!(await checkAuth(data.pin))) throw new Error("No autorizado")
    await updateOrderStatus(data.id, data.status)
    return { ok: true as const }
  })

export const deleteOrder = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.number().int().positive(),
      pin: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    if (!(await checkAuth(data.pin))) throw new Error("No autorizado")
    await removeOrder(data.id)
    return { ok: true as const }
  })

export const fetchStoreConfig = createServerFn({ method: "GET" }).handler(
  async () => getStoreConfig(),
)

export const updateStoreConfig = createServerFn({ method: "POST" })
  .validator(
    z.object({
      isOpen: z.boolean(),
      closedMessage: z.string().min(3).max(200),
      soldOutIds: z.array(z.string()),
      pin: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    if (!(await checkAuth(data.pin))) throw new Error("No autorizado")
    await saveStoreConfig({
      isOpen: data.isOpen,
      closedMessage: data.closedMessage,
      soldOutIds: data.soldOutIds,
    })
    return { ok: true as const }
  })

export const trackOrder = createServerFn({ method: "GET" })
  .validator(
    z.object({
      name: z.string().trim().min(2).max(80),
      phone: z.string().trim().min(9).max(20),
    }),
  )
  .handler(async ({ data }) => findOrderPublic(data.name, data.phone))

