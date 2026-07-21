'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function TenantGuard({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const orgSlug = params?.orgSlug as string;
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const { data: activeOrg, isPending: activeOrgPending } = authClient.useActiveOrganization();
  const { data: orgs, isPending: orgsPending } = authClient.useListOrganizations();

  // Prevent hydration mismatch: always render skeleton on first paint (both SSR and client),
  // then allow real content after the component has mounted and auth state is resolved.
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isPending = sessionPending || activeOrgPending || orgsPending;

  // Always show skeleton if not mounted yet (SSR + first client paint = identical output)
  // or if still loading auth state, or if the org slug doesn't match.
  if (!hasMounted || isPending || !session || !activeOrg || activeOrg.slug !== orgSlug) {
    return (
      <div className="flex flex-1 flex-col space-y-4 p-4 md:p-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 rounded bg-zinc-800" />
          <div className="h-10 w-24 rounded bg-zinc-800" />
        </div>
        {/* Tabs Skeleton */}
        <div className="h-10 w-44 rounded bg-zinc-800" />
        {/* Grid Cards Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 rounded-lg bg-zinc-800" />
          ))}
        </div>
        {/* Main Content Area Skeleton */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
          <div className="h-80 rounded-lg bg-zinc-800 lg:col-span-4" />
          <div className="h-80 rounded-lg bg-zinc-800 lg:col-span-3" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
