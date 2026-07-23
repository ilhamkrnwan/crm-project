'use client';

import { useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function OrgSync() {
  const router = useRouter();
  const params = useParams();
  const orgSlug = params?.orgSlug as string;
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const { data: activeOrg, isPending: activeOrgPending } = authClient.useActiveOrganization();
  const { data: orgs, isPending: orgsPending } = authClient.useListOrganizations();

  const syncInProgress = useRef<string | null>(null);

  useEffect(() => {
    // Wait for all auth/org details to finish loading
    if (sessionPending || activeOrgPending || orgsPending) return;

    // If there is no active session, redirect to login
    // Don't call signOut() here — it causes cascading signOut loops
    // when multiple components detect session=null simultaneously
    if (!session) {
      router.replace('/login');
      return;
    }

    // Only run workspace resolution if we are on an organization slug route
    if (!orgSlug) return;

    // If the user has no organizations, redirect to create their first one
    if (!orgs || orgs.length === 0) {
      router.push('/create-first-org');
      return;
    }

    // Find the organization matching the URL slug
    const matchedOrg = orgs.find((o) => o.slug === orgSlug);

    // If the slug in the URL is invalid (doesn't belong to the user's workspaces),
    // redirect them to their first valid organization workspace
    if (!matchedOrg) {
      router.push(`/${orgs[0].slug}/overview`);
      return;
    }

    // Silently synchronize Better Auth's in-memory active organization client state with the URL slug
    if (activeOrg?.id !== matchedOrg.id && syncInProgress.current !== matchedOrg.id) {
      syncInProgress.current = matchedOrg.id;
      authClient.organization.setActive({ organizationId: matchedOrg.id }).then((res) => {
        if (res?.error) {
          console.error("Failed to sync active organization state:", res.error);
        }
      });
    }
  }, [orgSlug, session, orgs, activeOrg, sessionPending, activeOrgPending, orgsPending, router]);

  return null;
}
