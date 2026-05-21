import { createServerFn } from "@tanstack/react-start";
import { db } from "../../db/index.js";
import { clients } from "../../db/schema.js";
import { eq } from "drizzle-orm";
import { z } from "zod";

const clientSchema = z.object({
  name: z.string().min(1),
  responsible: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  address: z.string().optional(),
  region: z.string().optional(),
  gpsLat: z.number().optional(),
  gpsLng: z.number().optional(),
  notes: z.string().optional(),
  orderDay: z.string().optional(),
  deliveryDay: z.string().optional(),
  cycleType: z.string().optional(),
  cycleDays: z.number().optional(),
  active: z.boolean().optional(),
});

export const getClients = createServerFn({ method: "GET" }).handler(async () => {
  return await db.select().from(clients).orderBy(clients.name);
});

export const getClient = createServerFn({ method: "GET" })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    const result = await db.select().from(clients).where(eq(clients.id, id));
    return result[0] ?? null;
  });

export const createClient = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof clientSchema>) => clientSchema.parse(data))
  .handler(async ({ data }) => {
    const [client] = await db.insert(clients).values(data).returning();
    return client;
  });

export const updateClient = createServerFn({ method: "POST" })
  .validator((data: { id: number } & z.infer<typeof clientSchema>) => data)
  .handler(async ({ data: { id, ...fields } }) => {
    const [client] = await db
      .update(clients)
      .set({ ...fields, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return client;
  });

export const deleteClient = createServerFn({ method: "POST" })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    await db.update(clients).set({ active: false }).where(eq(clients.id, id));
    return { ok: true };
  });
