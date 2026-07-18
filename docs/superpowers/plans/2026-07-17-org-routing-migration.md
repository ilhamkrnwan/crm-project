# CoreStack Dynamic Organization Routing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate dashboard routing to dynamic organization slug paths (`/[orgSlug]`) and update switching logic.

**Architecture:**
- Rename `src/app/dashboard` folder to `src/app/[orgSlug]`.
- Update Next.js `middleware.ts` to intercept root requests and redirect authenticated users to their active organization workspace.
- Update `app-sidebar.tsx` and `nav-config.ts` to prepend the active `orgSlug` to all navigation links.

**Tech Stack:** Next.js, Better Auth.

## Open Questions

> [!IMPORTANT]
> 1. **Login/Signup Routes:** Should `/login` and `/signup` remain at the root level (`/login`, `/signup`) instead of under `/[orgSlug]`? (Recommended: Yes, keep them at root level for public access).
> 2. **No Organization Fallback:** If a user logs in but has zero organizations, should we redirect them to a dedicated page (e.g., `/create-first-org`) to create their first workspace? (Recommended: Yes).
> 3. **Landing Page redirect:** Should visiting the root `/` redirect authenticated users directly to `/[orgSlug]/overview`? (Recommended: Yes).

## Proposed Changes

### Task 1: Rename Dashboard Folder & Prepend Nav Links
- Rename `apps/frontend/src/app/dashboard` to `apps/frontend/src/app/[orgSlug]`.
- Update sidebar navigation link generation to inject the current `orgSlug`.

### Task 2: Create First Organization Welcome Page
- Create `apps/frontend/src/app/create-first-org/page.tsx` for users without organizations.

### Task 3: Update Next.js Middleware & Redirect Logic
- Update `apps/frontend/src/middleware.ts` to handle session checking, redirecting to `/[orgSlug]/overview` or `/create-first-org`.

---

### Task 1: Rename Folder & Sidebar Routing Prefixes

**Files:**
- Modify: `apps/frontend/src/components/layout/app-sidebar.tsx`
- Modify: `apps/frontend/src/components/layout/org-switcher.tsx`

**Interfaces:**
- Consumes: Next.js router params
- Produces: Dynamic link paths prefixed with `/[orgSlug]`

- [ ] **Step 1: Write test**
Ensure folder renaming command is defined. We will use PowerShell command to rename the folder.
```powershell
Rename-Item -Path apps/frontend/src/app/dashboard -NewName "[orgSlug]"
```

- [ ] **Step 2: Update AppSidebar link resolution**
Modify `apps/frontend/src/components/layout/app-sidebar.tsx` to read `orgSlug` parameter and prefix links:
```tsx
import { useParams } from 'next/navigation';
// ...
export default function AppSidebar() {
  const params = useParams();
  const orgSlug = params?.orgSlug as string;
  // ...
  // In the render loops, prefix item.url with `/${orgSlug}` if it starts with /dashboard
  // e.g., href={item.url.replace('/dashboard', `/${orgSlug}`)}
```

- [ ] **Step 3: Update OrgSwitcher active selection push**
Modify `apps/frontend/src/components/layout/org-switcher.tsx` to redirect the user upon workspace selection:
```typescript
  const handleSelect = async (orgId: string) => {
    setLoading(true);
    try {
      const { data } = await authClient.organization.setActive({ organizationId: orgId });
      const selectedOrg = orgs?.find(o => o.id === orgId);
      if (selectedOrg) {
        toast.success('Switched workspace successfully');
        router.push(`/${selectedOrg.slug}/overview`);
      }
    } catch (err) {
      toast.error('Failed to switch workspace');
    } finally {
      setLoading(false);
    }
  };
```

- [ ] **Step 4: Commit**
```bash
git commit -m "feat: migrate routing layout to dynamic organization slug prefix"
```

---

### Task 2: Create First Organization Welcome Page

**Files:**
- Create: `apps/frontend/src/app/create-first-org/page.tsx`

**Interfaces:**
- Consumes: `authClient`
- Produces: Visual card forcing organization creation for new users

- [ ] **Step 1: Create create-first-org page**
Create `apps/frontend/src/app/create-first-org/page.tsx`:
```tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

export default function CreateFirstOrgPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const org = await authClient.organization.create({
        name,
        slug: name.toLowerCase().trim().replace(/\s+/g, '-')
      });
      if (org?.data) {
        toast.success('Workspace created successfully!');
        router.push(`/${org.data.slug}/overview`);
      }
    } catch (err) {
      toast.error('Failed to create workspace');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-background px-4 py-12'>
      <Card className='w-full max-w-md shadow-lg border border-border bg-card'>
        <CardHeader className='space-y-2 text-center'>
          <CardTitle className='text-2xl font-bold tracking-tight text-foreground'>
            Create your first workspace
          </CardTitle>
          <CardDescription className='text-muted-foreground'>
            You need a workspace organization to manage your modular services.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='orgName' className='text-foreground'>Workspace Name</Label>
              <Input
                id='orgName'
                placeholder='My Company Ltd.'
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type='submit' className='w-full' disabled={loading}>
              {loading ? 'Creating...' : 'Create Workspace'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Commit**
```bash
git add apps/frontend/src/app/create-first-org/page.tsx
git commit -m "feat: add create-first-org onboarding flow"
```

---

### Task 3: Update Next.js Middleware & Redirect Logic

**Files:**
- Modify: `apps/frontend/src/middleware.ts`

**Interfaces:**
- Consumes: Session cookies and request path
- Produces: Correct redirect response mapping to user active organization workspace

- [ ] **Step 1: Update middleware.ts**
Modify `apps/frontend/src/middleware.ts`:
```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('better-auth.session_token');
  const { pathname } = request.nextUrl;

  const publicRoutes = ['/login', '/signup', '/create-first-org'];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // If not logged in and trying to access protected workspace routes, redirect to login
  if (!token && !isPublicRoute && pathname !== '/') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If logged in and trying to access public routes (like login or signup), redirect to home page for processing
  if (token && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Let browser process request normally
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

- [ ] **Step 2: Create root home page redirect handler**
Modify `apps/frontend/src/app/page.tsx` to handle authentication check and redirect to `/create-first-org` or `/[orgSlug]/overview`:
```tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function RootPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { data: activeOrg } = authClient.useActiveOrganization();
  const { data: orgs } = authClient.useListOrganizations();

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.push('/login');
    } else if (activeOrg) {
      router.push(`/${activeOrg.slug}/overview`);
    } else if (orgs && orgs.length > 0) {
      // Set first org as active and redirect
      authClient.organization.setActive({ organizationId: orgs[0].id }).then(() => {
        router.push(`/${orgs[0].slug}/overview`);
      });
    } else {
      router.push('/create-first-org');
    }
  }, [session, isPending, activeOrg, orgs]);

  return (
    <div className='flex min-h-screen items-center justify-center bg-background text-muted-foreground'>
      Redirecting to your workspace...
    </div>
  );
}
```

- [ ] **Step 3: Run type check**
Run: `bun x tsc --noEmit`
Expected: PASS

- [ ] **Step 4: Commit**
```bash
git add apps/frontend/src/middleware.ts apps/frontend/src/app/page.tsx
git commit -m "feat: complete multi-tenant middleware and landing redirects"
```
