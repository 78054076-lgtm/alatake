import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  mode: text("mode").notNull(),
  customerName: text("customer_name").notNull(),
  deliveryAddress: text("delivery_address"),
  reservationDate: text("reservation_date"),
  reservationTime: text("reservation_time"),
  notes: text("notes"),
  items: jsonb("items")
    .$type<{ name: string; qty: number; price: number; total: number }[]>()
    .notNull(),
  total: integer("total").notNull(),
  payment: text("payment").notNull(),
  receiptName: text("receipt_name"),
  receiptType: text("receipt_type"),
  receiptData: text("receipt_data"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})
