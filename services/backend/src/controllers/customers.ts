import { Elysia, t } from 'elysia';
import { db } from '../db';
import * as schema from '../db/schema';

export const customersController = new Elysia({ prefix: '/api/customers' })
  .get('/', async () => {
    const customersList = await db.select().from(schema.customer).limit(50);
    return {
      success: true,
      data: customersList
    };
  })
  .get('/deals', async () => {
    const dealsList = await db.select().from(schema.deal).limit(50);
    return {
      success: true,
      data: dealsList
    };
  })
  .post(
    '/',
    async ({ body, set }) => {
      const [newCustomer] = await db
        .insert(schema.customer)
        .values({
          organizationId: body.organizationId || 'org_indotech_default',
          name: body.name,
          email: body.email,
          phone: body.phone,
        })
        .returning();

      set.status = 201;
      return {
        success: true,
        data: newCustomer
      };
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
        phone: t.Optional(t.String()),
        organizationId: t.Optional(t.String()),
      })
    }
  );
