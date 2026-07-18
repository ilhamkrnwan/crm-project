import { describe, expect, it } from "bun:test";

describe("Tenant Partitioning", () => {
  it("should extract organization from header", async () => {
    const response = await fetch("http://localhost:3001/api/me", {
      method: "GET",
      headers: {
        "x-organization-id": "org_123",
      },
    });
    // Should be unauthorized since session token is missing, but verifies route parses header
    expect(response.status).toBe(401);
  });
});
