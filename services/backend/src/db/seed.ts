import { faker } from '@faker-js/faker';
import { db } from './index';
import * as schema from './schema';

async function seed() {
  console.log('🌱 Starting database seeding...');

  try {
    // 1. Create Default Organization
    const [org] = await db
      .insert(schema.organization)
      .values({
        id: 'org_indotech_default',
        name: 'PT Indotech Berkah Abadi',
        slug: 'indotech-care',
        logo: 'https://api.slingacademy.com/public/sample-products/1.png',
        createdAt: new Date()
      })
      .onConflictDoNothing()
      .returning();

    const orgId = org?.id || 'org_indotech_default';

    // 2. Create Default User
    const [defaultUser] = await db
      .insert(schema.user)
      .values({
        id: 'user_admin_default',
        name: 'Admin Indotech',
        email: 'admin@indotech.co.id',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .onConflictDoNothing()
      .returning();

    const userId = defaultUser?.id || 'user_admin_default';

    // 3. Create Categories
    const categoriesList = ['Laundry Care', 'Home Care', 'Auto Care', 'Biang Ekstrak'];
    const insertedCategories = [];

    for (const catName of categoriesList) {
      const [inserted] = await db
        .insert(schema.category)
        .values({
          organizationId: orgId,
          name: catName,
          createdAt: new Date()
        })
        .returning();
      if (inserted) insertedCategories.push(inserted);
    }

    // 4. Create Warehouses
    const warehouseList = ['Gudang Utama Sleman', 'Gudang Cabang Jakarta', 'Gudang Surabaya'];
    const insertedWarehouses = [];

    for (const whName of warehouseList) {
      const [wh] = await db
        .insert(schema.warehouse)
        .values({
          organizationId: orgId,
          name: whName,
          location: faker.location.streetAddress(),
          createdAt: new Date()
        })
        .returning();
      if (wh) insertedWarehouses.push(wh);
    }

    // 5. Create Products & Variants
    const productNames = [
      'Deterjen Cair Super Lemon',
      'Pembersih Lantai Citrus',
      'Sabun Cuci Piring Konsentrat',
      'Sampo Mobil Gloss Shiner',
      'Peluncuran Biang DeterMat 1kg',
      'Parfum Laundry Sakura Premium'
    ];

    for (let i = 0; i < productNames.length; i++) {
      const cat = insertedCategories[i % insertedCategories.length];
      const [prod] = await db
        .insert(schema.product)
        .values({
          organizationId: orgId,
          categoryId: cat?.id,
          name: productNames[i],
          description: faker.commerce.productDescription(),
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();

      if (prod) {
        // Add Product Variant
        const [variant] = await db
          .insert(schema.productVariant)
          .values({
            productId: prod.id,
            sku: `SKU-${1000 + i}`,
            price: (faker.number.int({ min: 15, max: 150 }) * 1000).toString(),
            cost: (faker.number.int({ min: 8, max: 80 }) * 1000).toString(),
            createdAt: new Date(),
            updatedAt: new Date()
          })
          .returning();

        // Set initial Stock Levels across warehouses
        for (const wh of insertedWarehouses) {
          await db.insert(schema.stockLevel).values({
            warehouseId: wh.id,
            variantId: variant.id,
            quantity: faker.number.int({ min: 10, max: 200 }),
            minimumLevel: 15,
            updatedAt: new Date()
          });
        }
      }
    }

    // 6. Create Customers
    const insertedCustomers = [];
    for (let i = 0; i < 10; i++) {
      const [cust] = await db
        .insert(schema.customer)
        .values({
          organizationId: orgId,
          name: faker.person.fullName(),
          email: faker.internet.email().toLowerCase(),
          phone: faker.phone.number(),
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();
      if (cust) insertedCustomers.push(cust);
    }

    // 7. Create Pipeline & Deals
    const [pipe] = await db
      .insert(schema.pipeline)
      .values({
        organizationId: orgId,
        name: 'Sales Pipeline Utama',
        position: 1,
        createdAt: new Date()
      })
      .returning();

    if (pipe && insertedCustomers.length > 0) {
      const stages = ['open', 'won', 'lost'];
      for (let i = 0; i < 5; i++) {
        await db.insert(schema.deal).values({
          organizationId: orgId,
          customerId: insertedCustomers[i % insertedCustomers.length].id,
          pipelineId: pipe.id,
          title: `Pengadaan ${faker.commerce.productName()}`,
          value: (faker.number.int({ min: 5000, max: 100000 }) * 1000).toString(),
          winProbability: faker.number.int({ min: 20, max: 90 }),
          status: stages[i % stages.length],
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    }

    console.log('✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
  }
}

seed().then(() => process.exit(0));
