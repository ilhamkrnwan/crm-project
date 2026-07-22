'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

/**
 * Real Better Auth member + invitation management for the active cabang.
 * Salvaged from the old settings page (mock demo rewrite dropped it). This is
 * the one genuinely backend-connected screen in the demo — it degrades to an
 * empty list when no session/backend is present.
 */
export default function MembersManager() {
  const { data: activeOrg } = authClient.useActiveOrganization();
  const [members, setMembers] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
  const [inviting, setInviting] = useState(false);

  const refresh = async () => {
    if (!activeOrg) return;
    try {
      const [membersRes, invitesRes] = await Promise.all([
        authClient.organization.listMembers(),
        authClient.organization.listInvitations()
      ]);
      const membersList = (membersRes?.data as any)?.members || membersRes?.data;
      setMembers(Array.isArray(membersList) ? membersList : []);
      const invitesList = (invitesRes?.data as any)?.invitations || invitesRes?.data;
      setInvitations(Array.isArray(invitesList) ? invitesList : []);
    } catch (err) {
      console.error('Failed to fetch members or invitations', err);
    }
  };

  useEffect(() => {
    if (activeOrg) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOrg]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await authClient.organization.inviteMember({ email: inviteEmail, role: inviteRole });
      toast.success(`Undangan dikirim ke ${inviteEmail}`);
      setInviteEmail('');
      refresh();
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengirim undangan');
    } finally {
      setInviting(false);
    }
  };

  const handleCancelInvite = async (invitationId: string) => {
    try {
      await authClient.organization.cancelInvitation({ invitationId });
      toast.success('Undangan dibatalkan');
      refresh();
    } catch {
      toast.error('Gagal membatalkan undangan');
    }
  };

  const handleKick = async (memberId: string) => {
    if (!window.confirm('Hapus anggota ini dari cabang?')) return;
    try {
      await authClient.organization.removeMember({ memberIdOrEmail: memberId });
      toast.success('Anggota dihapus');
      refresh();
    } catch {
      toast.error('Gagal menghapus anggota');
    }
  };

  return (
    <Tabs defaultValue='members' className='w-full space-y-4'>
      <TabsList>
        <TabsTrigger value='members'>Anggota</TabsTrigger>
        <TabsTrigger value='invitations'>Undangan</TabsTrigger>
      </TabsList>

      <TabsContent value='members'>
        <Card>
          <CardHeader>
            <CardTitle className='text-lg'>Anggota aktif</CardTitle>
            <CardDescription>Kelola anggota dan peran di cabang ini.</CardDescription>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <div className='text-muted-foreground py-6 text-center text-sm'>
                Belum ada anggota (atau sesi/backend belum aktif).
              </div>
            ) : (
              <div className='divide-border divide-y'>
                {members.map((member: any) => (
                  <div key={member.id} className='flex items-center justify-between py-3 first:pt-0 last:pb-0'>
                    <div className='flex items-center gap-3'>
                      <Avatar className='h-9 w-9'>
                        <AvatarImage src={member.user?.image || undefined} alt={member.user?.name} />
                        <AvatarFallback className='bg-muted text-muted-foreground text-xs'>
                          {member.user?.name?.slice(0, 2).toUpperCase() || 'MB'}
                        </AvatarFallback>
                      </Avatar>
                      <div className='grid gap-0.5'>
                        <span className='text-foreground text-sm font-medium'>{member.user?.name}</span>
                        <span className='text-muted-foreground text-xs'>{member.user?.email}</span>
                      </div>
                    </div>
                    <div className='flex items-center gap-4'>
                      <Badge variant='secondary' className='capitalize'>{member.role}</Badge>
                      {member.role !== 'owner' && (
                        <Button variant='destructive' size='sm' className='h-8' onClick={() => handleKick(member.id)}>
                          Hapus
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value='invitations'>
        <div className='grid gap-6 md:grid-cols-2'>
          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>Undang anggota</CardTitle>
              <CardDescription>Kirim undangan email ke anggota baru.</CardDescription>
            </CardHeader>
            <form onSubmit={handleInvite}>
              <CardContent className='space-y-4'>
                <div className='space-y-2'>
                  <Label htmlFor='inviteEmail'>Alamat email</Label>
                  <Input
                    id='inviteEmail'
                    type='email'
                    placeholder='rekan@perusahaan.com'
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                    disabled={inviting}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='inviteRole'>Peran</Label>
                  <select
                    id='inviteRole'
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as 'admin' | 'member')}
                    disabled={inviting}
                    className='border-input bg-background focus-visible:ring-ring text-foreground flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs focus-visible:ring-1 focus-visible:outline-hidden disabled:opacity-50'
                  >
                    <option value='member'>Member</option>
                    <option value='admin'>Admin</option>
                  </select>
                </div>
              </CardContent>
              <CardFooter className='border-border flex justify-end border-t pt-4'>
                <Button type='submit' disabled={inviting}>
                  {inviting ? 'Mengirim...' : 'Kirim undangan'}
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>Undangan tertunda</CardTitle>
              <CardDescription>Kelola undangan yang sudah dikirim.</CardDescription>
            </CardHeader>
            <CardContent>
              {invitations.length > 0 ? (
                <div className='divide-border divide-y'>
                  {invitations.map((invite: any) => (
                    <div key={invite.id} className='flex items-center justify-between py-3 first:pt-0 last:pb-0'>
                      <div className='grid gap-0.5'>
                        <span className='text-foreground text-sm font-medium'>{invite.email}</span>
                        <span className='text-muted-foreground text-xs capitalize'>Peran: {invite.role}</span>
                      </div>
                      <Button
                        variant='outline'
                        size='sm'
                        className='text-destructive hover:bg-destructive/10 h-8'
                        onClick={() => handleCancelInvite(invite.id)}
                      >
                        Batalkan
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='text-muted-foreground py-6 text-center text-sm'>Tidak ada undangan tertunda.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  );
}
