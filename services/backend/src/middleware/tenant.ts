import { Elysia } from "elysia";
import { auth } from "../auth";

export const tenantPlugin = new Elysia({ name: "tenantPlugin" })
  .onBeforeHandle({ as: "global" }, async ({ request, set }) => {
    const url = new URL(request.url);
    
    // Skip public and auth paths
    if (
      url.pathname.startsWith("/api/auth") ||
      url.pathname === "/health" ||
      url.pathname === "/"
    ) {
      return;
    }

    const orgId = request.headers.get("x-organization-id");
    
    if (orgId) {
      // If user is not authenticated, let the auth guard handle 401
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session) {
        return;
      }

      try {
        // Validate that the organization exists on the server side
        const org = await auth.api.getFullOrganization({
          headers: request.headers,
          query: { organizationId: orgId }
        });
        
        if (!org) {
          set.status = 403;
          return { error: "Invalid organization workspace" };
        }
      } catch (err: any) {
        set.status = 403;
        return { error: "Invalid organization workspace" };
      }
    }
  })
  .derive(({ request }) => {
    const orgId = request.headers.get("x-organization-id");
    return { activeOrgId: orgId };
  });
