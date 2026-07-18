'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { authClient } from '@/lib/auth-client';

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  if (isPending) {
    return (
      <div className='flex h-[calc(100vh-4rem)] items-center justify-center bg-background text-muted-foreground'>
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className='flex h-[calc(100vh-4rem)] items-center justify-center bg-background text-destructive'>
        Not authenticated. Please log in.
      </div>
    );
  }

  return (
    <main className='flex-1 space-y-4 p-4 md:p-8 pt-6 bg-background min-h-screen text-foreground'>
      <div className='flex items-center justify-between space-y-2'>
        <h2 className='text-3xl font-bold tracking-tight text-foreground'>Profile Settings</h2>
      </div>

      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        <Card className='md:col-span-1 lg:col-span-1 border border-border bg-card'>
          <CardHeader className='text-center'>
            <div className='flex justify-center mb-4'>
              <Avatar className='h-24 w-24 border border-border shadow-md'>
                <AvatarImage src={user.image || undefined} alt={user.name} />
                <AvatarFallback className='text-2xl bg-muted text-muted-foreground'>
                  {user.name?.slice(0, 2).toUpperCase() || 'US'}
                </AvatarFallback>
              </Avatar>
            </div>
            <CardTitle className='text-xl font-bold text-foreground'>{user.name}</CardTitle>
            <CardDescription className='text-muted-foreground'>{user.email}</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4 text-center'>
            <div className='inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary ring-1 ring-inset ring-primary/20'>
              Active Account
            </div>
            <p className='text-xs text-muted-foreground'>
              Member since: {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>

        <Card className='md:col-span-1 lg:col-span-2 border border-border bg-card'>
          <CardHeader>
            <CardTitle className='text-lg font-semibold text-foreground'>Account Details</CardTitle>
            <CardDescription className='text-muted-foreground'>
              Manage your profile credentials and user identity parameters
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='name' className='text-foreground'>Full Name</Label>
                <Input
                  id='name'
                  type='text'
                  value={user.name}
                  disabled
                  className='cursor-not-allowed bg-muted text-muted-foreground'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='email' className='text-foreground'>Email Address</Label>
                <Input
                  id='email'
                  type='email'
                  value={user.email}
                  disabled
                  className='cursor-not-allowed bg-muted text-muted-foreground'
                />
              </div>
            </div>

            <div className='space-y-2 pt-2'>
              <Label htmlFor='userId' className='text-foreground'>User Identifier</Label>
              <Input
                id='userId'
                type='text'
                value={user.id}
                disabled
                className='font-mono text-xs cursor-not-allowed bg-muted text-muted-foreground'
              />
            </div>

            <div className='space-y-2'>
              <Label className='text-foreground'>Email Verification Status</Label>
              <div className='flex items-center gap-2 text-sm text-foreground'>
                {user.emailVerified ? (
                  <span className='flex items-center gap-1.5 text-emerald-500 font-medium'>
                    <span className='h-2 w-2 rounded-full bg-emerald-500' />
                    Verified
                  </span>
                ) : (
                  <span className='flex items-center gap-1.5 text-amber-500 font-medium'>
                    <span className='h-2 w-2 rounded-full bg-amber-500' />
                    Unverified
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
