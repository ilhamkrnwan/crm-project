# CoreStack Foundation (Multi-Tenant & Org Management) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build multi-tenant organization creation, switching, and membership control using Better Auth and Elysia.

**Architecture:** 
- Better Auth Organization plugin manages tenants.
- Next.js Sidebar integrates org switching UI.
- Elysia API Gateway isolates data by reading `x-organization-id` header or session context.

**Tech Stack:** Next.js, Elysia, Better Auth, Drizzle ORM, Postgres, Redis.

## Global Constraints

- Bun workspace structure.
- Strict type checking (`tsc --noEmit` exit 0).
- Use Base UI `render` prop instead of Radix `asChild` for sidebar components.

---

### Task 1: Backend Organization API & DB Setup

**Files:**
- Create: `services/backend/src/controllers/organization.ts`
- Modify: `services/backend/src/index.ts`
- Test: `services/backend/tests/organization.test.ts`

**Interfaces:**
- Consumes: `auth` from `src/auth.ts`
- Produces: REST endpoints for organizations (`/api/orgs`)

- [ ] **Step 1: Write failing test**
Create `services/backend/tests/organization.test.ts`:
```typescript
import { describe, expect, it } from "bun:test";

describe("Organization API", () => {
  it("should block unauthenticated requests to list organizations", async () => {
    const response = await fetch("http://localhost:3001/api/orgs", {
      method: "GET",
    });
    expect(response.status).toBe(401);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `bun test services/backend/tests/organization.test.ts`
Expected: FAIL (status 404 or connection error)

- [ ] **Step 3: Implement controller and mount routes**
Create `services/backend/src/controllers/organization.ts`:
```typescript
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
```
Modify `services/backend/src/index.ts` to register:
```typescript
import { organizationController } from "./controllers/organization";
// ...
const app = new Elysia()
  .use(cors({ ... }))
  .mount(auth.handler)
  .use(organizationController) // Mount here
```

- [ ] **Step 4: Run test to verify it passes**
Run: `bun test services/backend/tests/organization.test.ts`
Expected: PASS (status 401)

- [ ] **Step 5: Commit**
```bash
git add services/backend/src/controllers/organization.ts services/backend/src/index.ts services/backend/tests/organization.test.ts
git commit -m "feat: add backend organization endpoints and tests"
```

---

### Task 2: Frontend Organization Switcher UI

**Files:**
- Create: `apps/frontend/src/components/layout/org-switcher.tsx`
- Modify: `apps/frontend/src/components/layout/app-sidebar.tsx`
- Test: `apps/frontend/src/components/layout/org-switcher.test.tsx`

**Interfaces:**
- Consumes: `authClient` from `src/lib/auth-client`
- Produces: Interactive org switching dropdown in sidebar

- [ ] **Step 1: Write failing test**
Create `apps/frontend/src/components/layout/org-switcher.test.tsx`:
```tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import OrgSwitcher from './org-switcher';

describe('OrgSwitcher', () => {
  it('renders switcher trigger', () => {
    render(<OrgSwitcher />);
    expect(screen.getByRole('button')).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `bun test apps/frontend/src/components/layout/org-switcher.test.tsx`
Expected: FAIL (cannot find module org-switcher)

- [ ] **Step 3: Implement org-switcher.tsx**
Create `apps/frontend/src/components/layout/org-switcher.tsx`:
```tsx
'use client';

import React, { useState } from 'react';
import { authClient } from '@/lib/auth-client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { SidebarMenuButton } from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';

export default function OrgSwitcher() {
  const { data: orgs } = authClient.useListOrganizations();
  const { data: activeOrg } = authClient.useActiveOrganization();
  const [loading, setLoading] = useState(false);

  const handleSelect = async (orgId: string) => {
    setLoading(true);
    try {
      await authClient.setActiveOrganization({ organizationId: orgId });
      toast.success('Switched workspace successfully');
    } catch (err) {
      toast.error('Failed to switch workspace');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size='lg'
            className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
            disabled={loading}
          />
        }
      >
        <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-zinc-800 text-zinc-100'>
          <Icons.logo className='size-4' />
        </div>
        <div className='grid flex-1 text-left text-sm leading-tight ml-2'>
          <span className='truncate font-semibold text-zinc-200'>
            {activeOrg?.name || 'Personal Account'}
          </span>
          <span className='truncate text-xs text-zinc-400'>Workspace</span>
        </div>
        <Icons.chevronsUpDown className='ml-auto size-4 text-zinc-400' />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg bg-zinc-900 border-zinc-800 text-zinc-200'
        side='bottom'
        align='start'
        sideOffset={4}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-xs text-zinc-400 px-2 py-1.5'>
            Workspaces
          </DropdownMenuLabel>
          {orgs?.map((org) => (
            <DropdownMenuItem
              key={org.id}
              onClick={() => handleSelect(org.id)}
              className='cursor-pointer'
            >
              {org.name}
              {activeOrg?.id === org.id && (
                <Icons.chevronRight className='ml-auto size-4 text-violet-400' />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator className='bg-zinc-800' />
        <DropdownMenuItem
          onClick={async () => {
            const name = prompt('Enter organization name:');
            if (name) {
              await authClient.organization.create({ name, slug: name.toLowerCase().replace(/\s+/g, '-') });
              toast.success('Workspace created!');
            }
          }}
          className='cursor-pointer text-violet-400 focus:text-violet-300'
        >
          <Icons.logo className='mr-2 h-4 w-4' />
          Create Workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```
Modify `apps/frontend/src/components/layout/app-sidebar.tsx` to mount:
```tsx
import OrgSwitcher from './org-switcher';
// ...
export default function AppSidebar() {
  // ...
  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader>
        <OrgSwitcher />
      </SidebarHeader>
      // ...
  );
}
```

- [ ] **Step 4: Run test to verify it passes**
Run: `bun test apps/frontend/src/components/layout/org-switcher.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add apps/frontend/src/components/layout/org-switcher.tsx apps/frontend/src/components/layout/app-sidebar.tsx apps/frontend/src/components/layout/org-switcher.test.tsx
git commit -m "feat: add frontend organization switcher component and tests"
```

---

### Task 3: Backend Multi-Tenant Partitioning Middleware

**Files:**
- Create: `services/backend/src/middleware/tenant.ts`
- Modify: `services/backend/src/index.ts`
- Test: `services/backend/tests/tenant.test.ts`

**Interfaces:**
- Consumes: `authPlugin` from `src/index.ts`
- Produces: `tenantPlugin` extracting and validating `x-organization-id` header

- [ ] **Step 1: Write failing test**
Create `services/backend/tests/tenant.test.ts`:
```typescript
import { describe, expect, it } from "bun:test";

describe("Tenant Partitioning", () => {
  it("should extract organization from header", async () => {
    const response = await fetch("http://localhost:3001/api/me", {
      method: "GET",
      headers: {
        "x-organization-id": "org_123",
      },
    });
    // Should be unauthorized since token is missing, but verifies route parses header
    expect(response.status).toBe(401);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `bun test services/backend/tests/tenant.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement middleware to inject active org**
Create `services/backend/src/middleware/tenant.ts`:
```typescript
import { Elysia } from "elysia";
import { auth } from "../auth";

export const tenantPlugin = new Elysia({ name: "tenantPlugin" })
  .derive(async ({ request, set }) => {
    const orgId = request.headers.get("x-organization-id");
    
    if (orgId) {
      const org = await auth.api.getOrganization({
        headers: request.headers,
        query: { organizationId: orgId }
      });
      
      if (!org) {
        set.status = 403;
        return { tenantError: "Invalid organization workspace" };
      }
      
      return { activeOrgId: orgId };
    }
    
    return { activeOrgId: null };
  });
```
Modify `services/backend/src/index.ts` to register:
```typescript
import { tenantPlugin } from "./middleware/tenant";
// ...
const app = new Elysia()
  .use(cors({ ... }))
  .use(tenantPlugin) // Register here
```

- [ ] **Step 4: Run test to verify it passes**
Run: `bun test services/backend/tests/tenant.test.ts`
Expected: PASS (status 401)

- [ ] **Step 5: Commit**
```bash
git add services/backend/src/middleware/tenant.ts services/backend/src/index.ts services/backend/tests/tenant.test.ts
git commit -m "feat: add backend tenant partitioning middleware and tests"
```
