import { describe, expect, it } from "bun:test";

describe("Organization API", () => {
  it("should block unauthenticated requests to list organizations", async () => {
    const response = await fetch("http://localhost:3001/api/orgs", {
      method: "GET",
    });
    expect(response.status).toBe(401);
  });
});
