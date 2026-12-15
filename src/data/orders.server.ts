import { env } from "cloudflare:workers"
import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@tanstack/react-start/server"
import { eq } from "drizzle-orm"
import { SignJWT, jwtVerify } from "jose"

import { withDatabase } from "#/db/index.ts"
import { orders } from "#/db/schema/orders.ts"

const SESSION_SECRET = "ala-take-owner-session-2026"
const SESSION_COOKIE = "ala_orders_session"

async function signSession() {
  return new SignJWT({ role: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(new TextEncoder().encode(SESSION_SECRET))
}

export async function isOwnerSession() {
  const token = getCookie(SESSION_COOKIE)
  if (!token) return false
  try {
    await jwtVerify(token, new TextEncoder().encode(SESSION_SECRET))
    return true
  } catch {
    return false
  }
}

export async function startOwnerSession(pin: string) {
  const expected = String((env as Record<string, unknown>).ADMIN_TOKEN ?? process.env.ADMIN_TOKEN ?? "").trim()
  if (!expected || pin.replace(/\s|\*|\./g, "") !== expected) {
    return { ok: false as const }
  }
  setCookie(SESSION_COOKIE, await signSession(), {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
  })
  return { ok: true as const }
}

export async function endOwnerSession() {
  deleteCookie(SESSION_COOKIE, { path: "/" })
}

export type NewOrder = {
  mode: "delivery" | "reserva"
  customerName: string
  deliveryAddress: string | null
  reservationDate: string | null
  reservationTime: string | null
  notes: string | null
  items: { name: string; qty: number; price: number; total: number }[]
  total: number
  payment: "yape" | "coordinado"
  receiptName: string | null
  receiptType: string | null
  receiptData: string | null
}

function reference() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5)
  const random = Math.floor(Math.random() * 46656)
    .toString(36)
    .toUpperCase()
    .padStart(3, "0")
  return `ALA-${stamp}${random}`
}

export async function createOrder(order: NewOrder) {
  return withDatabase(async (db) => {
    const [row] = await db
      .insert(orders)
      .values({ ...order, reference: reference() })
      .returning({ id: orders.id, reference: orders.reference })
    return row
  })
}

export async function listOrders() {
  return withDatabase(async (db) => {
    const rows = await db.execute(
      `select id, reference, mode, customer_name, delivery_address,
              reservation_date, reservation_time, notes, items, total, payment,
              receipt_name, receipt_type, receipt_data, status, created_at
         from orders
              where reference != 'ALA-CONFIG'
        order by created_at desc
        limit 200`,
    )
    return rows.map((row) => ({
      id: Number(row.id),
      reference: String(row.reference),
      mode: String(row.mode) as "delivery" | "reserva",
      customerName: String(row.customer_name),
      deliveryAddress: row.delivery_address
        ? String(row.delivery_address)
        : null,
      reservationDate: row.reservation_date
        ? String(row.reservation_date)
        : null,
      reservationTime: row.reservation_time
        ? String(row.reservation_time)
        : null,
      notes: row.notes ? String(row.notes) : null,
      items: row.items as {
        name: string
        qty: number
        price: number
        total: number
      }[],
      total: Number(row.total),
      payment: String(row.payment) as "yape" | "coordinado",
      receiptName: row.receipt_name ? String(row.receipt_name) : null,
      receiptType: row.receipt_type ? String(row.receipt_type) : null,
      receiptData: row.receipt_data ? String(row.receipt_data) : null,
      status: String(row.status) as "pending" | "paid" | "delivered",
      createdAt: new Date(String(row.created_at)).toISOString(),
    }))
  })
}
export async function updateOrderStatus(
  id: number,
  status: "pending" | "paid" | "delivered",
) {
  return withDatabase(async (db) => {
    await db.update(orders).set({ status }).where(eq(orders.id, id))
  })
}

export async function removeOrder(id: number) {
  return withDatabase(async (db) => {
    await db.delete(orders).where(eq(orders.id, id))
  })
}
export type StoreConfig = {
  isOpen: boolean
  closedMessage: string
  soldOutIds: string[]
}

const DEFAULT_CONFIG: StoreConfig = {
  isOpen: true,
  closedMessage: "Cerramos por hoy. ¡Volvemos mañana con más alitas!",
  soldOutIds: [],
}

export async function getStoreConfig(): Promise<StoreConfig> {
  return withDatabase(async (db) => {
    const rows = await db.execute(
      `select notes from orders where reference = 'ALA-CONFIG' limit 1`,
    )
    const raw = rows[0]?.notes
    if (!raw) return DEFAULT_CONFIG
    try {
      const parsed = JSON.parse(String(raw)) as Partial<StoreConfig>
      return {
        isOpen: parsed.isOpen ?? true,
        closedMessage: parsed.closedMessage || DEFAULT_CONFIG.closedMessage,
        soldOutIds: Array.isArray(parsed.soldOutIds) ? parsed.soldOutIds : [],
      }
    } catch {
      return DEFAULT_CONFIG
    }
  })
}

export async function saveStoreConfig(config: StoreConfig) {
  return withDatabase(async (db) => {
    const payload = JSON.stringify(config)
    const existing = await db.execute(
      `select id from orders where reference = 'ALA-CONFIG' limit 1`,
    )
    if (existing.length > 0) {
      await db
        .update(orders)
        .set({ notes: payload })
        .where(eq(orders.reference, "ALA-CONFIG"))
    } else {
      await db.insert(orders).values({
        reference: "ALA-CONFIG",
        mode: "delivery",
        customerName: "CONFIG",
        notes: payload,
        items: [],
        total: 0,
        payment: "yape",
        status: "delivered",
      })
    }
  })
}

export async function findOrderPublic(name: string, phone: string) {
  const cleanName = name.trim().toLowerCase().replace(/'/g, "")
  const digits = phone.replace(/\D/g, "")
  if (cleanName.length < 2 || digits.length < 9) return null
  return withDatabase(async (db) => {
    const rows = await db.execute(
      `select reference, mode, customer_name, items, total, status, created_at
         from orders
        where reference != 'ALA-CONFIG'
          and lower(customer_name) like '%${cleanName}%'
          and notes like '%${digits}%'
        order by created_at desc
        limit 1`,
    )
    const r = rows[0]
    if (!r) return null
    return {
      reference: String(r.reference),
      mode: String(r.mode) as "delivery" | "reserva",
      customerName: String(r.customer_name),
      items: (typeof r.items === "string" ? JSON.parse(r.items) : r.items) as Array<{
        name: string
        qty: number
      }>,
      total: Number(r.total),
      status: String(r.status) as "pending" | "paid" | "delivered",
      createdAt: String(r.created_at),
    }
  })
}
