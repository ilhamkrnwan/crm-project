'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { SidebarMenuButton } from '@/components/ui/sidebar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';

export default function OrgSwitcher() {
  const router = useRouter();
  const { data: orgs, isPending: orgsPending } = authClient.useListOrganizations();
  const { data: activeOrg, isPending: activeOrgPending } = authClient.useActiveOrganization();
  const [loading, setLoading] = useState(false);
  
  // Dialog state for creating organization
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleSelect = async (orgId: string) => {
    setLoading(true);
    try {
      await authClient.organization.setActive({ organizationId: orgId });
      const selectedOrg = orgs?.find(o => o.id === orgId);
      if (selectedOrg) {
        toast.success('Switched workspace successfully');
        router.push(`/${selectedOrg.slug}/overview`);
        router.refresh();
      }
    } catch (err) {
      toast.error('Failed to switch workspace');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    
    setCreating(true);
    try {
      const org = await authClient.organization.create({
        name: newOrgName,
        slug: newOrgName.toLowerCase().trim().replace(/\s+/g, '-')
      });
      toast.success('Workspace created successfully!');
      setNewOrgName('');
      setDialogOpen(false);
      
      if (org?.data) {
        await authClient.organization.setActive({ organizationId: org.data.id });
        router.push(`/${org.data.slug}/overview`);
        router.refresh();
      }
    } catch (err) {
      toast.error('Failed to create workspace');
    } finally {
      setCreating(false);
    }
  };

  const isFetching = orgsPending || activeOrgPending || loading;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
              disabled={isFetching}
            />
          }
        >
          <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-zinc-800 text-zinc-100'>
            <Icons.logo className='size-4' />
          </div>
          <div className='grid flex-1 text-left text-sm leading-tight ml-2'>
            {isFetching ? (
              <div className="flex flex-col gap-1">
                <div className="h-3.5 w-24 animate-pulse rounded bg-zinc-800" />
                <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
              </div>
            ) : (
              <>
                <span className='truncate font-semibold text-zinc-200'>
                  {activeOrg?.name || 'Personal Account'}
                </span>
                <span className='truncate text-xs text-zinc-400'>Workspace</span>
              </>
            )}
          </div>
          <Icons.chevronsUpDown className='ml-auto size-4 text-zinc-400' />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg bg-popover border-border text-popover-foreground'
          side='bottom'
          align='start'
          sideOffset={4}
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className='text-xs text-muted-foreground px-2 py-1.5'>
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
                  <Icons.chevronRight className='ml-auto size-4 text-primary' />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator className='bg-border' />
          <DropdownMenuItem
            onClick={() => setDialogOpen(true)}
            className='cursor-pointer text-primary focus:text-primary'
          >
            <Icons.logo className='mr-2 h-4 w-4' />
            Create Workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Workspace</DialogTitle>
            <DialogDescription>
              Add a new organization workspace to manage your modular stack.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateOrg} className='space-y-4'>
            <div className='space-y-2'>
              <label htmlFor='orgName' className='text-sm font-medium text-foreground'>
                Workspace Name
              </label>
              <Input
                id='orgName'
                placeholder='My Company Ltd.'
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                required
                disabled={creating}
              />
            </div>
            <DialogFooter className='pt-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => setDialogOpen(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={creating}>
                {creating ? 'Creating...' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
