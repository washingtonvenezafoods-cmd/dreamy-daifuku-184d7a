import { createServerFn } from "@tanstack/react-start";
import { db } from "../../db/index.js";
import { orders, orderItems, clients, products, clientConsumption, sequenceCounters } from "../../db/schema.js";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

async function generateCode(prefix: string): Promise<string> {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const existing = await db.select().from(sequenceCounters).where(eq(sequenceCounters.prefix, prefix));
  let counter = 1;
  if (existing.length > 0) {
    const rec = existing[0];
    counter = rec.lastDate === today ? (rec.counter ?? 0) + 1 : 1;
    await db.update(sequenceCounters).set({ lastDate: today, counter }).where(eq(sequenceCounters.prefix, prefix));
  } else {
    await db.insert(sequenceCounters).values({ prefix, lastDate: today, counter: 1 });
  }
  return `${prefix}-${today}-${String(counter).padStart(4, "0")}`;
}

export const getOrders = createServerFn({ method: "GET" }).handler(async () => {
  const rows = await db
    .select({ order: orders, client: clients })
    .from(orders)
    .innerJoin(clients, eq(orders.clientId, clients.id))
    .orderBy(desc(orders.createdAt));
  return rows;
});

export const getOrderById = createServerFn({ method: "GET" })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    const [row] = await db
      .select({ order: orders, client: clients })
      .from(orders)
      .innerJoin(clients, eq(orders.clientId, clients.id))
      .where(eq(orders.id, id));
    if (!row) return null;
    const items = await db
      .select({ item: orderItems, product: products })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));
    return { ...row, items };
  });

const orderSchema = z.object({
  clientId: z.number(),
  orderDate: z.string(),
  deliveryDate: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    productId: z.number(),
    quantityUnits: z.number(),
    quantityPackages: z.number(),
    currentStock: z.number().optional(),
    predictedConsumption: z.number().optional(),
  })),
});

export const createOrder = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof orderSchema>) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    const code = await generateCode("PED");
    const totalPackages = data.items.reduce((s, i) => s + i.quantityPackages, 0);
    const [order] = await db.insert(orders).values({
      code,
      clientId: data.clientId,
      orderDate: data.orderDate,
      deliveryDate: data.deliveryDate,
      notes: data.notes,
      totalPackages: Math.round(totalPackages),
    }).returning();
    if (data.items.length > 0) {
      await db.insert(orderItems).values(
        data.items.map((i) => ({ ...i, orderId: order.id }))
      );
    }
    return order;
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .validator((data: { id: number; status: string }) => data)
  .handler(async ({ data }) => {
    const [order] = await db.update(orders).set({ status: data.status, updatedAt: new Date() }).where(eq(orders.id, data.id)).returning();
    return order;
  });

export const getClientConsumption = createServerFn({ method: "GET" })
  .validator((clientId: number) => clientId)
  .handler(async ({ data: clientId }) => {
    const rows = await db
      .select({ consumption: clientConsumption, product: products })
      .from(clientConsumption)
      .innerJoin(products, eq(clientConsumption.productId, products.id))
      .where(eq(clientConsumption.clientId, clientId));
    return rows;
  });

const consumptionSchema = z.object({
  clientId: z.number(),
  productId: z.number(),
  dayOfWeek: z.string(),
  quantityUnits: z.number(),
});

export const upsertConsumption = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof consumptionSchema>) => data)
  .handler(async ({ data }) => {
    const existing = await db
      .select()
      .from(clientConsumption)
      .where(eq(clientConsumption.clientId, data.clientId));
    const match = existing.find(
      (r) => r.productId === data.productId && r.dayOfWeek === data.dayOfWeek
    );
    if (match) {
      await db.update(clientConsumption).set({ quantityUnits: data.quantityUnits, updatedAt: new Date() }).where(eq(clientConsumption.id, match.id));
    } else {
      await db.insert(clientConsumption).values(data);
    }
    return { ok: true };
  });
