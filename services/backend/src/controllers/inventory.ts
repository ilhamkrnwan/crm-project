import { Elysia, t } from 'elysia';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';

export const inventoryController = new Elysia({ prefix: '/api/inventory' })
  .get('/', async () => {
    const stockLevels = await db.select().from(schema.stockLevel);
    const warehouses = await db.select().from(schema.warehouse);

    return {
      success: true,
      data: {
        stockLevels,
        warehouses
      }
    };
  })
  .post(
    '/adjust',
    async ({ body, set }) => {
      const { stockLevelId, newQuantity } = body;

      const [updated] = await db
        .update(schema.stockLevel)
        .set({
          quantity: newQuantity,
          updatedAt: new Date()
        })
        .where(eq(schema.stockLevel.id, stockLevelId))
        .returning();

      return {
        success: true,
        message: 'Stok berhasil disesuaikan',
        data: updated
      };
    },
    {
      body: t.Object({
        stockLevelId: t.String(),
        newQuantity: t.Number(),
      })
    }
  );
