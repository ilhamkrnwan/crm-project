import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { redis } from "./cache/redis";
import { auth } from "./auth";
import { organizationController } from "./controllers/organization";
import { whatsappController } from "./controllers/whatsapp";
import { inboxController } from "./controllers/inbox";
import { settingsController } from "./controllers/settings";
import { productsController } from "./controllers/products";
import { customersController } from "./controllers/customers";
import { inventoryController } from "./controllers/inventory";
import { tenantPlugin } from "./middleware/tenant";

// Auth protection plugin
const authPlugin = new Elysia({ name: "authPlugin" })
  .macro({
    auth: {
      async resolve({ set, request }) {
        const session = await auth.api.getSession({ headers: request.headers });
        if (!session) {
          set.status = 401;
          return { error: "Unauthorized" };
        }
        return {
          user: session.user,
          session: session.session,
        };
      },
    },
  });

const app = new Elysia()
  // Configure CORS to allow frontend cookies sharing
  .use(
    cors({
      origin: "http://localhost:3000",
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization", "x-organization-id"],
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    })
  )
  .use(tenantPlugin)
  // Mount Better Auth handler (automatically maps /api/auth/* routes)
  .mount(auth.handler)
  .use(organizationController)
  .use(whatsappController)
  .use(inboxController)
  .use(settingsController)
  .use(productsController)
  .use(customersController)
  .use(inventoryController)
  .get("/", () => ({
    message: "Welcome to CoreStack API Gateway",
    status: "healthy",
    timestamp: new Date().toISOString()
  }))
  .get("/health", async () => {
    let dbStatus = "healthy";
    let redisStatus = "healthy";

    try {
      await db.execute(sql`SELECT 1`);
    } catch (e) {
      dbStatus = "unhealthy";
    }

    try {
      await redis.ping();
    } catch (e) {
      redisStatus = "unhealthy";
    }

    return {
      status: dbStatus === "healthy" && redisStatus === "healthy" ? "healthy" : "degraded",
      services: {
        database: dbStatus,
        cache: redisStatus
      }
    };
  })
  // Register the auth macro plugin
  .use(authPlugin)
  // Protected test route example
  .get("/api/me", ({ user, session }) => {
    return {
      authenticated: true,
      user,
      session,
    };
  }, {
    auth: true,
  })
  .listen(process.env.PORT || 3001); // Running on port 3001

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
