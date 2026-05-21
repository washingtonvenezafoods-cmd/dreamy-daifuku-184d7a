import { createServerFn } from "@tanstack/react-start";
import { db } from "../../db/index.js";
import { products } from "../../db/schema.js";
import { eq } from "drizzle-orm";
import { z } from "zod";

const productSchema = z.object({
  description: z.string().min(1),
  category: z.string().optional(),
  fermentationType: z.string().optional(),
  unitWeight: z.number().optional(),
  packageWeight: z.number().optional(),
  unitsPerPackage: z.number().optional(),
  validity: z.number().optional(),
  productType: z.string().optional(),
  active: z.boolean().optional(),
});

export const getProducts = createServerFn({ method: "GET" }).handler(async () => {
  return await db.select().from(products).where(eq(products.active, true)).orderBy(products.description);
});

export const createProduct = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof productSchema>) => productSchema.parse(data))
  .handler(async ({ data }) => {
    const unitsPerPackage =
      data.unitsPerPackage ??
      (data.unitWeight && data.packageWeight
        ? Math.round(data.packageWeight / data.unitWeight)
        : undefined);
    const [product] = await db.insert(products).values({ ...data, unitsPerPackage }).returning();
    return product;
  });

export const updateProduct = createServerFn({ method: "POST" })
  .validator((data: { id: number } & z.infer<typeof productSchema>) => data)
  .handler(async ({ data: { id, ...fields } }) => {
    const unitsPerPackage =
      fields.unitsPerPackage ??
      (fields.unitWeight && fields.packageWeight
        ? Math.round(fields.packageWeight / fields.unitWeight)
        : undefined);
    const [product] = await db
      .update(products)
      .set({ ...fields, unitsPerPackage })
      .where(eq(products.id, id))
      .returning();
    return product;
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .validator((id: number) => id)
  .handler(async ({ data: id }) => {
    await db.update(products).set({ active: false }).where(eq(products.id, id));
    return { ok: true };
  });
