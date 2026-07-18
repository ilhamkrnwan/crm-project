import { Elysia } from "elysia";
import { auth } from "../auth";

export const organizationController = new Elysia({ prefix: "/api/orgs" })
  .get("/", async ({ request, set }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      set.status = 401;
      return { error: "Unauthorized" };
    }
    const organizations = await auth.api.listOrganizations({
      headers: request.headers,
    });
    return organizations;
  })
  .post("/", async ({ body, request, set }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      set.status = 401;
      return { error: "Unauthorized" };
    }
    const { name, slug } = body as { name: string; slug: string };
    const org = await auth.api.createOrganization({
      headers: request.headers,
      body: { name, slug },
    });
    return org;
  });
