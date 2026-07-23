import { Elysia, t } from 'elysia';
import { eq, ilike, or } from 'drizzle-orm';
import { db } from '../db';
import * as schema from '../db/schema';

export const productsController = new Elysia({ prefix: '/api/products' })
  .get('/', async ({ query }) => {
    const search = query?.search;
    
    let whereClause = undefined;
    if (search) {
      whereClause = or(
        ilike(schema.product.name, `%${search}%`),
        ilike(schema.product.description, `%${search}%`)
      );
    }

    const productsList = await db.query.product.findMany({
      where: whereClause,
      with: {
        category: true,
      },
      limit: 50,
    });

    return {
      success: true,
      data: productsList
    };
  })
  .get('/categories', async () => {
    const categoriesList = await db.select().from(schema.category);
    return {
      success: true,
      data: categoriesList
    };
  })
  .post(
    '/',
    async ({ body, set }) => {
      const [newProduct] = await db
        .insert(schema.product)
        .values({
          organizationId: body.organizationId || 'org_indotech_default',
          name: body.name,
          description: body.description,
          categoryId: body.categoryId,
        })
        .returning();

      set.status = 201;
      return {
        success: true,
        data: newProduct
      };
    },
    {
      body: t.Object({
        name: t.String(),
        description: t.Optional(t.String()),
        categoryId: t.Optional(t.String()),
        organizationId: t.Optional(t.String()),
      })
    }
  );
