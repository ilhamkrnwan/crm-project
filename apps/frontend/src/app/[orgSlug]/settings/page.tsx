'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  
  // Organization Hooks
  const { data: activeOrg, isPending: orgPending } = authClient.useActiveOrganization();
  const [members, setMembers] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // General Settings State
  const [orgName, setOrgName] = useState('');
  const [orgSlug, setOrgSlug] = useState('');
  const [savingOrg, setSavingOrg] = useState(false);

  // Invite Member State
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
  const [inviting, setInviting] = useState(false);

  const fetchMembersAndInvitations = async () => {
    if (!activeOrg) return;
    try {
      const [membersRes, invitesRes] = await Promise.all([
        authClient.organization.listMembers(),
        authClient.organization.listInvitations()
      ]);
      
      if (membersRes?.data) {
        const membersList = (membersRes.data as any).members || membersRes.data;
        setMembers(Array.isArray(membersList) ? membersList : []);
      }
      
      if (invitesRes?.data) {
        const invitesList = (invitesRes.data as any).invitations || invitesRes.data;
        setInvitations(Array.isArray(invitesList) ? invitesList : []);
      }
    } catch (err) {
      console.error('Failed to fetch members or invitations', err);
    } finally {
      setLoadingData(false);
    }
  };

  // Sync state when active org loads
  useEffect(() => {
    if (activeOrg) {
      setOrgName(activeOrg.name);
      setOrgSlug(activeOrg.slug);
      fetchMembersAndInvitations();
    }
  }, [activeOrg]);

  const handleUpdateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !orgSlug.trim()) return;
    setSavingOrg(true);
    try {
      await authClient.organization.update({
        data: {
          name: orgName,
          slug: orgSlug.toLowerCase().trim().replace(/\s+/g, '-')
        }
      });
      toast.success('Workspace details updated successfully!');
      router.push(`/${orgSlug}/settings`);
      router.refresh();
    } catch (err) {
      toast.error('Failed to update workspace details');
    } finally {
      setSavingOrg(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await authClient.organization.inviteMember({
        email: inviteEmail,
        role: inviteRole
      });
      toast.success(`Invitation sent to ${inviteEmail}`);
      setInviteEmail('');
      fetchMembersAndInvitations();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to send invitation');
    } finally {
      setInviting(false);
    }
  };

  const handleCancelInvite = async (invitationId: string) => {
    try {
      await authClient.organization.cancelInvitation({
        invitationId
      });
      toast.success('Invitation cancelled');
      fetchMembersAndInvitations();
    } catch (err) {
      toast.error('Failed to cancel invitation');
    }
  };

  const handleKickMember = async (memberId: string) => {
    const confirm = window.confirm('Are you sure you want to remove this member?');
    if (!confirm) return;
    try {
      await authClient.organization.removeMember({
        memberIdOrEmail: memberId
      });
      toast.success('Member removed');
      fetchMembersAndInvitations();
    } catch (err) {
      toast.error('Failed to remove member');
    }
  };

  if (orgPending || (activeOrg && loadingData)) {
    return (
      <div className='flex h-[calc(100vh-8rem)] items-center justify-center bg-background text-muted-foreground'>
        Loading configurations...
      </div>
    );
  }

  if (!activeOrg) {
    return (
      <div className='flex h-[calc(100vh-8rem)] items-center justify-center bg-background text-destructive'>
        No active organization workspace found.
      </div>
    );
  }

  return (
    <main className='flex-1 space-y-6 p-4 md:p-8 pt-6 bg-background min-h-screen text-foreground'>
      <div className='flex items-center justify-between space-y-2'>
        <h2 className='text-3xl font-bold tracking-tight text-foreground'>Workspace Settings</h2>
      </div>

      <Tabs defaultValue='preferences' className='w-full space-y-4'>
        <TabsList>
          <TabsTrigger value='preferences'>Preferences</TabsTrigger>
          <TabsTrigger value='members'>Team Members</TabsTrigger>
          <TabsTrigger value='invitations'>Invitations</TabsTrigger>
        </TabsList>

        <TabsContent value='preferences'>
          <Card className='max-w-xl border border-border bg-card shadow-sm'>
            <CardHeader>
              <CardTitle className='text-lg font-semibold text-foreground'>Workspace Details</CardTitle>
              <CardDescription className='text-muted-foreground'>
                Edit organization workspace display name and URL slug.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleUpdateOrg}>
              <CardContent className='space-y-4'>
                <div className='space-y-2'>
                  <Label htmlFor='orgName' className='text-foreground'>Workspace Name</Label>
                  <Input
                    id='orgName'
                    type='text'
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                    disabled={savingOrg}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='orgSlug' className='text-foreground'>Workspace Slug (URL)</Label>
                  <Input
                    id='orgSlug'
                    type='text'
                    value={orgSlug}
                    onChange={(e) => setOrgSlug(e.target.value)}
                    required
                    disabled={savingOrg}
                  />
                </div>
              </CardContent>
              <CardFooter className='border-t border-border pt-4 flex justify-end'>
                <Button type='submit' disabled={savingOrg}>
                  {savingOrg ? 'Saving...' : 'Save Workspace'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value='members'>
          <Card className='border border-border bg-card shadow-sm'>
            <CardHeader>
              <CardTitle className='text-lg font-semibold text-foreground'>Active Members</CardTitle>
              <CardDescription className='text-muted-foreground'>
                Manage team members and roles inside this workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='divide-y divide-border'>
                {members?.map((member: any) => (
                  <div key={member.id} className='flex items-center justify-between py-3 first:pt-0 last:pb-0'>
                    <div className='flex items-center gap-3'>
                      <Avatar className='h-9 w-9 border border-border shadow-xs'>
                        <AvatarImage src={member.user?.image || undefined} alt={member.user?.name} />
                        <AvatarFallback className='bg-muted text-muted-foreground text-xs'>
                          {member.user?.name?.slice(0, 2).toUpperCase() || 'MB'}
                        </AvatarFallback>
                      </Avatar>
                      <div className='grid gap-0.5'>
                        <span className='text-sm font-medium text-foreground'>{member.user?.name}</span>
                        <span className='text-xs text-muted-foreground'>{member.user?.email}</span>
                      </div>
                    </div>
                    <div className='flex items-center gap-4'>
                      <span className='inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground border border-border capitalize'>
                        {member.role}
                      </span>
                      {member.role !== 'owner' && (
                        <Button
                          variant='destructive'
                          size='sm'
                          className='h-8'
                          onClick={() => handleKickMember(member.id)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='invitations' className='space-y-4'>
          <div className='grid gap-6 md:grid-cols-2'>
            <Card className='border border-border bg-card shadow-sm'>
              <CardHeader>
                <CardTitle className='text-lg font-semibold text-foreground'>Invite Member</CardTitle>
                <CardDescription className='text-muted-foreground'>
                  Send email invitations to new team members.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleInviteMember}>
                <CardContent className='space-y-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='inviteEmail' className='text-foreground'>Email Address</Label>
                    <Input
                      id='inviteEmail'
                      type='email'
                      placeholder='colleague@company.com'
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      required
                      disabled={inviting}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='inviteRole' className='text-foreground'>Role</Label>
                    <select
                      id='inviteRole'
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as 'admin' | 'member')}
                      disabled={inviting}
                      className='flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 text-foreground'
                    >
                      <option value='member'>Member</option>
                      <option value='admin'>Admin</option>
                    </select>
                  </div>
                </CardContent>
                <CardFooter className='border-t border-border pt-4 flex justify-end'>
                  <Button type='submit' disabled={inviting}>
                    {inviting ? 'Sending...' : 'Send Invite'}
                  </Button>
                </CardFooter>
              </form>
            </Card>

            <Card className='border border-border bg-card shadow-sm'>
              <CardHeader>
                <CardTitle className='text-lg font-semibold text-foreground'>Pending Invitations</CardTitle>
                <CardDescription className='text-muted-foreground'>
                  Manage open invites sent to prospective members.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='divide-y divide-border'>
                  {invitations && invitations.length > 0 ? (
                    invitations.map((invite: any) => (
                      <div key={invite.id} className='flex items-center justify-between py-3 first:pt-0 last:pb-0'>
                        <div className='grid gap-0.5'>
                          <span className='text-sm font-medium text-foreground'>{invite.email}</span>
                          <span className='text-xs text-muted-foreground capitalize'>Role: {invite.role}</span>
                        </div>
                        <Button
                          variant='outline'
                          size='sm'
                          className='h-8 text-destructive hover:bg-destructive/10'
                          onClick={() => handleCancelInvite(invite.id)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className='text-center py-6 text-sm text-muted-foreground'>
                      No pending invitations.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
}
