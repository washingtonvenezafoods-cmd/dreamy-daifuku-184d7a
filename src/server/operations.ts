import { createServerFn } from "@tanstack/react-start";
import { db } from "../../db/index.js";
import { maintenance, exchanges, clients, equipment, products, sequenceCounters } from "../../db/schema.js";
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

const maintenanceSchema = z.object({
  clientId: z.number(),
  equipmentId: z.number(),
  problem: z.string(),
  reason: z.string().optional(),
  notes: z.string().optional(),
  responsible: z.string().optional(),
  priority: z.string().optional(),
  scheduledDate: z.string().optional(),
});

export const getMaintenance = createServerFn({ method: "GET" }).handler(async () => {
  return await db
    .select({ m: maintenance, client: clients, eq: equipment })
    .from(maintenance)
    .innerJoin(clients, eq(maintenance.clientId, clients.id))
    .innerJoin(equipment, eq(maintenance.equipmentId, equipment.id))
    .orderBy(desc(maintenance.createdAt));
});

export const createMaintenance = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof maintenanceSchema>) => data)
  .handler(async ({ data }) => {
    const code = await generateCode("MAN");
    const [m] = await db.insert(maintenance).values({ ...data, code }).returning();
    return m;
  });

export const updateMaintenanceStatus = createServerFn({ method: "POST" })
  .validator((data: { id: number; status: string }) => data)
  .handler(async ({ data }) => {
    const [m] = await db
      .update(maintenance)
      .set({ status: data.status, resolvedAt: data.status === "resolved" ? new Date() : undefined, updatedAt: new Date() })
      .where(eq(maintenance.id, data.id))
      .returning();
    return m;
  });

const exchangeSchema = z.object({
  clientId: z.number(),
  productId: z.number(),
  quantity: z.number(),
  reason: z.string(),
  authorizedBy: z.string().optional(),
  notes: z.string().optional(),
  exchangeType: z.string().optional(),
});

export const getExchanges = createServerFn({ method: "GET" }).handler(async () => {
  return await db
    .select({ ex: exchanges, client: clients, product: products })
    .from(exchanges)
    .innerJoin(clients, eq(exchanges.clientId, clients.id))
    .innerJoin(products, eq(exchanges.productId, products.id))
    .orderBy(desc(exchanges.createdAt));
});

export const createExchange = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof exchangeSchema>) => data)
  .handler(async ({ data }) => {
    const prefix = data.exchangeType === "return" ? "DEV" : "TRO";
    const code = await generateCode(prefix);
    const [ex] = await db.insert(exchanges).values({ ...data, code }).returning();
    return ex;
  });

export const updateExchangeStatus = createServerFn({ method: "POST" })
  .validator((data: { id: number; status: string }) => data)
  .handler(async ({ data }) => {
    const [ex] = await db
      .update(exchanges)
      .set({ status: data.status, resolvedAt: data.status === "resolved" ? new Date() : undefined })
      .where(eq(exchanges.id, data.id))
      .returning();
    return ex;
  });
