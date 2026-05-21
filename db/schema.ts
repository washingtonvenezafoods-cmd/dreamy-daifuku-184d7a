import {
  pgTable, serial, text, timestamp, integer, boolean, real, jsonb, date, varchar
} from "drizzle-orm/pg-core";

export const clients = pgTable("clients", {
  id: serial().primaryKey(),
  name: text("name").notNull(),
  responsible: text("responsible"),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  address: text("address"),
  region: text("region"),
  gpsLat: real("gps_lat"),
  gpsLng: real("gps_lng"),
  notes: text("notes"),
  purchaseFrequency: text("purchase_frequency").default("weekly"),
  orderDay: text("order_day"),
  deliveryDay: text("delivery_day"),
  cycleType: text("cycle_type").default("weekly"),
  cycleDays: integer("cycle_days").default(7),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const products = pgTable("products", {
  id: serial().primaryKey(),
  description: text("description").notNull(),
  category: text("category"),
  fermentationType: text("fermentation_type"),
  unitWeight: real("unit_weight"),
  packageWeight: real("package_weight"),
  unitsPerPackage: integer("units_per_package"),
  validity: integer("validity"),
  productType: text("product_type").default("standard"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clientConsumption = pgTable("client_consumption", {
  id: serial().primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  productId: integer("product_id").notNull().references(() => products.id),
  dayOfWeek: text("day_of_week").notNull(),
  quantityUnits: real("quantity_units").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial().primaryKey(),
  code: varchar("code", { length: 30 }).unique().notNull(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  orderDate: date("order_date").notNull(),
  deliveryDate: date("delivery_date"),
  status: text("status").default("pending"),
  notes: text("notes"),
  totalPackages: integer("total_packages").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial().primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  productId: integer("product_id").notNull().references(() => products.id),
  quantityUnits: real("quantity_units").default(0),
  quantityPackages: real("quantity_packages").default(0),
  currentStock: real("current_stock").default(0),
  predictedConsumption: real("predicted_consumption").default(0),
});

export const equipment = pgTable("equipment", {
  id: serial().primaryKey(),
  name: text("name").notNull(),
  category: text("category"),
  description: text("description"),
  totalQuantity: integer("total_quantity").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clientEquipment = pgTable("client_equipment", {
  id: serial().primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  equipmentId: integer("equipment_id").notNull().references(() => equipment.id),
  quantity: integer("quantity").default(1),
  deliveredAt: date("delivered_at"),
  notes: text("notes"),
  status: text("status").default("active"),
});

export const equipmentRequests = pgTable("equipment_requests", {
  id: serial().primaryKey(),
  code: varchar("code", { length: 30 }).unique().notNull(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  equipmentId: integer("equipment_id").notNull().references(() => equipment.id),
  quantity: integer("quantity").default(1),
  requestType: text("request_type").default("new"),
  status: text("status").default("pending"),
  notes: text("notes"),
  requestedAt: timestamp("requested_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const maintenance = pgTable("maintenance", {
  id: serial().primaryKey(),
  code: varchar("code", { length: 30 }).unique().notNull(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  equipmentId: integer("equipment_id").notNull().references(() => equipment.id),
  problem: text("problem").notNull(),
  reason: text("reason"),
  notes: text("notes"),
  responsible: text("responsible"),
  priority: text("priority").default("medium"),
  status: text("status").default("open"),
  photoUrl: text("photo_url"),
  scheduledDate: date("scheduled_date"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const exchanges = pgTable("exchanges", {
  id: serial().primaryKey(),
  code: varchar("code", { length: 30 }).unique().notNull(),
  clientId: integer("client_id").notNull().references(() => clients.id),
  productId: integer("product_id").notNull().references(() => products.id),
  quantity: real("quantity").notNull(),
  reason: text("reason").notNull(),
  authorizedBy: text("authorized_by"),
  notes: text("notes"),
  photoUrl: text("photo_url"),
  status: text("status").default("pending"),
  exchangeType: text("exchange_type").default("exchange"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const sequenceCounters = pgTable("sequence_counters", {
  id: serial().primaryKey(),
  prefix: varchar("prefix", { length: 10 }).unique().notNull(),
  lastDate: varchar("last_date", { length: 10 }),
  counter: integer("counter").default(0),
});
