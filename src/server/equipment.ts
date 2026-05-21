import { createServerFn } from "@tanstack/react-start";
import { db } from "../../db/index.js";
import { equipment, clientEquipment, equipmentRequests, clients, sequenceCounters } from "../../db/schema.js";
import { eq, desc } from "drizzle-orm";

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

export const getEquipment = createServerFn({ method: "GET" }).handler(async () => {
  return await db.select().from(equipment).orderBy(equipment.name);
});

export const createEquipment = createServerFn({ method: "POST" })
  .validator((data: { name: string; category?: string; description?: string; totalQuantity?: number }) => data)
  .handler(async ({ data }) => {
    const [eq_] = await db.insert(equipment).values(data).returning();
    return eq_;
  });

export const getClientEquipment = createServerFn({ method: "GET" })
  .validator((clientId: number) => clientId)
  .handler(async ({ data: clientId }) => {
    return await db
      .select({ ce: clientEquipment, eq: equipment })
      .from(clientEquipment)
      .innerJoin(equipment, eq(clientEquipment.equipmentId, equipment.id))
      .where(eq(clientEquipment.clientId, clientId));
  });

export const getEquipmentRequests = createServerFn({ method: "GET" }).handler(async () => {
  return await db
    .select({ req: equipmentRequests, client: clients, eq: equipment })
    .from(equipmentRequests)
    .innerJoin(clients, eq(equipmentRequests.clientId, clients.id))
    .innerJoin(equipment, eq(equipmentRequests.equipmentId, equipment.id))
    .orderBy(desc(equipmentRequests.requestedAt));
});

export const createEquipmentRequest = createServerFn({ method: "POST" })
  .validator((data: { clientId: number; equipmentId: number; quantity?: number; requestType?: string; notes?: string }) => data)
  .handler(async ({ data }) => {
    const code = await generateCode("REQ");
    const [req] = await db.insert(equipmentRequests).values({ ...data, code }).returning();
    return req;
  });

export const updateRequestStatus = createServerFn({ method: "POST" })
  .validator((data: { id: number; status: string }) => data)
  .handler(async ({ data }) => {
    const [req] = await db
      .update(equipmentRequests)
      .set({ status: data.status, resolvedAt: data.status === "resolved" ? new Date() : undefined })
      .where(eq(equipmentRequests.id, data.id))
      .returning();
    return req;
  });
