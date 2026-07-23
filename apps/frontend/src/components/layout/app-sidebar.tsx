'use client';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';
import { getApp, getActiveAppId, DEFAULT_APP_ID } from '@/config/app-config';
import { useMediaQuery } from '@/hooks/use-media-query';
import Link from 'next/link';
import { usePathname, useRouter, useParams } from 'next/navigation';
import * as React from 'react';
import { Icons } from '../icons';
import { authClient } from '@/lib/auth-client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import OrgSwitcher from './org-switcher';

export default function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const orgSlug = params?.orgSlug as string;

  const { isOpen } = useMediaQuery();
  const activeAppId = getActiveAppId(pathname, orgSlug) ?? DEFAULT_APP_ID;
  const activeApp = getApp(activeAppId);
  const filteredGroups = activeApp?.groups ?? [];
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;

  const [signingOut, setSigningOut] = React.useState(false);

  const handleSignOut = async () => {
    if (signingOut) return; // Prevent double-click
    setSigningOut(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success('Signed out successfully');
            // Use hard redirect to completely reset all React state and hooks.
            // This prevents race conditions where useSession() in other components
            // (OrgSync, TenantGuard) detect session=null and trigger redundant signOuts.
            window.location.href = '/login';
          },
          onError: () => {
            toast.error('Failed to sign out');
            setSigningOut(false);
          }
        }
      });
    } catch {
      toast.error('Failed to sign out');
      setSigningOut(false);
    }
  };

  const getResolvedUrl = (url: string) => {
    if (!orgSlug) return url;
    return url.replace('/dashboard', `/${orgSlug}`);
  };

  React.useEffect(() => {
    // Side effects based on sidebar state changes
  }, [isOpen]);

  return (
    <Sidebar collapsible='icon' className='left-16'>
      <SidebarHeader>
        <OrgSwitcher />
      </SidebarHeader>
      <SidebarContent className='overflow-x-hidden'>
        {filteredGroups.map((group) => (
          <SidebarGroup key={group.label || 'ungrouped'} className='py-0'>
            {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
            <SidebarMenu>
              {group.items.map((item: NavItem) => {
                const Icon = item.icon && item.icon in Icons ? Icons[item.icon as keyof typeof Icons] : Icons.logo;
                const resolvedUrl = getResolvedUrl(item.url);
                const isActive = pathname === resolvedUrl;

                return item?.items && item?.items?.length > 0 ? (
                  <Collapsible
                    key={item.title}
                    defaultOpen={item.isActive}
                    className='group/collapsible'
                    render={<SidebarMenuItem />}
                  >
                    <CollapsibleTrigger
                      render={
                        <SidebarMenuButton tooltip={item.title} isActive={isActive} />
                      }
                    >
                      {item.icon && <Icon />}
                      <span>{item.title}</span>
                      <Icons.chevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items?.map((subItem: NavItem) => {
                          const resolvedSubUrl = getResolvedUrl(subItem.url);
                          return (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton
                                isActive={pathname === resolvedSubUrl}
                                render={<Link href={resolvedSubUrl} />}
                              >
                                <span>{subItem.title}</span>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={isActive}
                      render={<Link href={resolvedUrl} />}
                    >
                      <Icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size='lg'
                    className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
                  />
                }
              >
                {sessionPending ? (
                  <div className="flex items-center gap-2 w-full">
                    <div className="h-8 w-8 rounded-lg animate-pulse bg-zinc-800" />
                    <div className="flex flex-col gap-1 flex-1">
                      <div className="h-3.5 w-20 animate-pulse rounded bg-zinc-800" />
                      <div className="h-3 w-28 animate-pulse rounded bg-zinc-800" />
                    </div>
                  </div>
                ) : user ? (
                  <>
                    <Avatar className='h-8 w-8 rounded-lg'>
                      <AvatarImage src={user.image || undefined} alt={user.name} />
                      <AvatarFallback className='rounded-lg bg-muted text-muted-foreground'>
                        {user.name?.slice(0, 2).toUpperCase() || 'US'}
                      </AvatarFallback>
                    </Avatar>
                    <div className='grid flex-1 text-left text-sm leading-tight ml-2'>
                      <span className='truncate font-semibold text-foreground'>{user.name}</span>
                      <span className='truncate text-xs text-muted-foreground'>{user.email}</span>
                    </div>
                  </>
                ) : (
                  <span className='truncate'>Account</span>
                )}
                <Icons.chevronsUpDown className='ml-auto size-4 text-muted-foreground' />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg bg-popover border-border text-popover-foreground'
                side='bottom'
                align='end'
                sideOffset={4}
              >
                {user ? (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className='p-0 font-normal'>
                        <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
                          <Avatar className='h-8 w-8 rounded-lg'>
                            <AvatarImage src={user.image || undefined} alt={user.name} />
                            <AvatarFallback className='rounded-lg bg-muted text-muted-foreground'>
                              {user.name?.slice(0, 2).toUpperCase() || 'US'}
                            </AvatarFallback>
                          </Avatar>
                          <div className='grid flex-1 text-left text-sm leading-tight'>
                            <span className='truncate font-semibold'>{user.name}</span>
                            <span className='text-muted-foreground truncate text-xs'>{user.email}</span>
                          </div>
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator className='bg-border' />
                    <DropdownMenuItem render={<Link href={`/${orgSlug || 'dashboard'}/profile`} />} className='cursor-pointer'>
                      <Icons.user className='mr-2 h-4 w-4' />
                      Profile Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem className='text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer' onClick={handleSignOut}>
                      <Icons.logout className='mr-2 h-4 w-4' />
                      Log out
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className='p-0 font-normal'>
                        <div className='text-muted-foreground px-1 py-1.5 text-sm'>
                          Sign in to manage your account
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator className='bg-border' />
                    <DropdownMenuItem render={<Link href='/login' />}>
                      <Icons.login className='mr-2 h-4 w-4' />
                      Sign In
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
