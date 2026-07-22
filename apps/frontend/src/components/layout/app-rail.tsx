'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useParams } from 'next/navigation';
import { businessApps, railBottom, getActiveAppId } from '@/config/app-config';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Left icon rail — brand mark, the modular app ("workspace") switcher
 * (CRM, POS, Stock, Chat), and a bottom utility cluster.
 */
export default function AppRail() {
  const pathname = usePathname();
  const params = useParams();
  const orgSlug = (params?.orgSlug as string) || 'dashboard';
  const activeAppId = getActiveAppId(pathname, orgSlug);

  return (
    <aside className='bg-sidebar border-sidebar-border sticky top-0 z-20 flex h-svh w-16 flex-none flex-col items-center gap-1 self-start border-r py-3'>
      <Link
        href={`/${orgSlug}/overview`}
        aria-label='CoreStack'
        className='mb-1 flex size-10 items-center justify-center rounded-xl bg-white border border-zinc-800 dark:border-zinc-700 shadow-xs p-1.5'
      >
        <img src='/corestack_logo.png' alt='CoreStack' className='size-full object-contain' />
      </Link>

      <div className='bg-sidebar-border mb-1 h-px w-8' />

      {businessApps.map((app) => {
        const Icon = Icons[app.icon] ?? Icons.logo;
        const firstUrl = app.groups[0]?.items[0]?.url ?? '/dashboard/overview';
        const href = firstUrl.replace('/dashboard', `/${orgSlug}`);
        const isActive = activeAppId === app.id;

        return (
          <Tooltip key={app.id}>
            <TooltipTrigger
              render={
                <Link
                  href={href}
                  aria-label={app.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex size-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50'
                  )}
                />
              }
            >
              <Icon className='size-5' />
              <span>{app.label}</span>
            </TooltipTrigger>
            <TooltipContent side='right'>{app.label}</TooltipContent>
          </Tooltip>
        );
      })}

      <div className='mt-auto flex flex-col items-center gap-1'>
        {railBottom.map((link) => {
          const Icon = Icons[link.icon] ?? Icons.settings;
          const href = link.url.replace('/dashboard', `/${orgSlug}`);
          const isActive = activeAppId === 'org';
          return (
            <Tooltip key={link.url}>
              <TooltipTrigger
                render={
                  <Link
                    href={href}
                    aria-label={link.label}
                    className={cn(
                      'flex size-11 items-center justify-center rounded-xl transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50'
                    )}
                  />
                }
              >
                <Icon className='size-5' />
              </TooltipTrigger>
              <TooltipContent side='right'>{link.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </aside>
  );
}
