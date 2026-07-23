import { createAuthClient } from "better-auth/react";
import { organizationClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // IMPORTANT: Point to the FRONTEND origin, not the backend.
  // Auth API calls are proxied to the backend via Next.js rewrites in next.config.ts.
  // This ensures cookies are set on the correct domain (same-origin).
  baseURL: typeof window !== "undefined"
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  plugins: [
    organizationClient(),
  ],
});

// Export helper hooks and functions for clean component usage
export const {
  useSession,
  signIn,
  signUp,
  signOut,
  organization,
  useListOrganizations,
  useActiveOrganization,
} = authClient;

// Export typed session and user for use across the app
export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];

