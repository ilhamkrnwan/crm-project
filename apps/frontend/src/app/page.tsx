'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function RootPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const { data: activeOrg, isPending: isActiveOrgPending } = authClient.useActiveOrganization();
  const { data: orgs, isPending: isOrgsPending } = authClient.useListOrganizations();

  const isPending = isSessionPending || isActiveOrgPending || isOrgsPending;

  useEffect(() => {
    if (isPending) return;

    // No session → just redirect to login (don't call signOut — that causes loops)
    if (!session) {
      router.replace('/login');
      return;
    }

    if (activeOrg) {
      router.replace(`/${activeOrg.slug}/overview`);
    } else if (orgs && orgs.length > 0) {
      // Set first org as active and redirect
      authClient.organization.setActive({ organizationId: orgs[0].id }).then((res) => {
        if (!res?.error) {
          router.replace(`/${orgs[0].slug}/overview`);
        } else {
          console.error("Failed to set active organization:", res.error);
        }
      });
    } else {
      router.replace('/create-first-org');
    }
  }, [session, isPending, activeOrg, orgs, router]);

  return (
    <div className='flex min-h-screen items-center justify-center bg-background text-muted-foreground'>
      <div className='flex items-center gap-2'>
        <div className='h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent' />
        <span>Redirecting to your workspace...</span>
      </div>
    </div>
  );
}

