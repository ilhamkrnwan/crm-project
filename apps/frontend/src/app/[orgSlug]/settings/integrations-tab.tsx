'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';
import Image from 'next/image';

export function IntegrationsTab({ orgId }: { orgId: string }) {
  // AI Config State
  const [aiProvider, setAiProvider] = useState('gemini');
  const [aiModel, setAiModel] = useState('gemini-1.5-flash');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiBaseUrl, setAiBaseUrl] = useState('');
  const [savingAi, setSavingAi] = useState(false);
  const [loadingAi, setLoadingAi] = useState(true);

  // WhatsApp State
  const [waQr, setWaQr] = useState<string | null>(null);
  const [waStatus, setWaStatus] = useState<string>('disconnected');
  const [loadingWa, setLoadingWa] = useState(false);

  useEffect(() => {
    fetchAiConfig();
  }, [orgId]);

  const fetchAiConfig = async () => {
    try {
      const data = await apiClient<any>(`/settings/ai/${orgId}`);
      if (data) {
        setAiProvider(data.aiProvider || 'gemini');
        setAiModel(data.aiModel || 'gemini-1.5-flash');
        setAiApiKey(data.aiApiKey || '');
        setAiBaseUrl(data.aiBaseUrl || '');
      }
    } catch (err) {
      console.error('Failed to fetch AI settings', err);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSaveAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAi(true);
    try {
      await apiClient(`/settings/ai/${orgId}`, {
        method: 'PUT',
        body: JSON.stringify({ aiProvider, aiModel, aiApiKey, aiBaseUrl })
      });
      toast.success('AI Configuration saved successfully!');
    } catch (err) {
      toast.error('Failed to save AI configuration');
    } finally {
      setSavingAi(false);
    }
  };

  const handleGenerateQr = async () => {
    setLoadingWa(true);
    try {
      const data = await apiClient<any>(`/settings/whatsapp/qr`);
      if (data.isLoggedIn) {
        setWaStatus('connected');
        setWaQr(null);
        toast.success('WhatsApp is already connected!');
      } else if (data.qr) {
        setWaQr(data.qr);
        setWaStatus('waiting_scan');
      } else {
        toast.error('Failed to get QR code');
      }
    } catch (err) {
      toast.error('Failed to connect to WhatsApp Gateway');
    } finally {
      setLoadingWa(false);
    }
  };

  const handleDisconnectWa = async () => {
    if (!window.confirm('Are you sure you want to disconnect WhatsApp?')) return;
    setLoadingWa(true);
    try {
      await apiClient(`/settings/whatsapp/logout`, { method: 'POST' });
      setWaStatus('disconnected');
      setWaQr(null);
      toast.success('WhatsApp disconnected successfully');
    } catch (err) {
      toast.error('Failed to disconnect WhatsApp');
    } finally {
      setLoadingWa(false);
    }
  };

  return (
    <div className='grid gap-6 md:grid-cols-2'>
      {/* AI Configuration Card */}
      <Card className='border border-border bg-card shadow-sm'>
        <CardHeader>
          <CardTitle className='text-lg font-semibold text-foreground'>AI Configuration</CardTitle>
          <CardDescription className='text-muted-foreground'>
            Set up your AI Chatbot provider and API Key.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSaveAi}>
          <CardContent className='space-y-4'>
            {loadingAi ? (
              <div className="text-sm text-muted-foreground">Loading config...</div>
            ) : (
              <>
                <div className='space-y-2'>
                  <Label htmlFor='aiProvider'>Provider</Label>
                  <select
                    id='aiProvider'
                    value={aiProvider}
                    onChange={(e) => setAiProvider(e.target.value)}
                    className='flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring text-foreground'
                  >
                    <option value='gemini'>Google Gemini</option>
                    <option value='openai'>OpenAI</option>
                    <option value='openai_compatible'>Custom (OpenAI-compatible)</option>
                  </select>
                </div>

                {aiProvider === 'openai_compatible' && (
                  <div className='space-y-2'>
                    <Label htmlFor='aiBaseUrl'>Base URL</Label>
                    <Input
                      id='aiBaseUrl'
                      type='text'
                      value={aiBaseUrl}
                      onChange={(e) => setAiBaseUrl(e.target.value)}
                      placeholder='https://freetokenfaucet.com/v1'
                      required
                    />
                  </div>
                )}

                <div className='space-y-2'>
                  <Label htmlFor='aiModel'>Model</Label>
                  <Input
                    id='aiModel'
                    type='text'
                    value={aiModel}
                    onChange={(e) => setAiModel(e.target.value)}
                    placeholder='e.g., gemini-1.5-flash or gpt-4o-mini'
                    required
                  />
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='aiApiKey'>API Key</Label>
                  <Input
                    id='aiApiKey'
                    type='password'
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder='Enter your API Key'
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave blank to use the system default `.env` key.
                  </p>
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className='border-t border-border pt-4 flex justify-end'>
            <Button type='submit' disabled={savingAi || loadingAi}>
              {savingAi ? 'Saving...' : 'Save Config'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* WhatsApp Connection Card */}
      <Card className='border border-border bg-card shadow-sm'>
        <CardHeader>
          <CardTitle className='text-lg font-semibold text-foreground'>WhatsApp Connection</CardTitle>
          <CardDescription className='text-muted-foreground'>
            Connect your WhatsApp number to the CRM via QR Code.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4 flex flex-col items-center justify-center min-h-[200px]'>
          {waStatus === 'connected' ? (
            <div className="flex flex-col items-center gap-2">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-2">
                ✓
              </div>
              <p className="text-sm font-medium text-green-600">WhatsApp is Connected</p>
            </div>
          ) : waQr ? (
             <div className="flex flex-col items-center gap-4">
                {/* gowa usually returns base64 prefixed with data:image/png;base64, or just base64 string */}
                <div className="bg-white p-2 rounded-lg shadow-sm border border-border overflow-hidden flex justify-center">
                  <img src={waQr} alt="WhatsApp QR Code" className="w-[200px] h-[200px] object-contain" />
                </div>
                <p className="text-xs text-muted-foreground text-center">Scan this QR Code using your WhatsApp app to link your device.</p>
             </div>
          ) : (
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">You are currently disconnected.</p>
            </div>
          )}
        </CardContent>
        <CardFooter className='border-t border-border pt-4 flex justify-between'>
          {waStatus === 'connected' || waStatus === 'waiting_scan' ? (
            <Button variant="destructive" onClick={handleDisconnectWa} disabled={loadingWa} className="w-full">
              {loadingWa ? 'Disconnecting...' : 'Disconnect WhatsApp'}
            </Button>
          ) : (
             <Button onClick={handleGenerateQr} disabled={loadingWa} className="w-full">
              {loadingWa ? 'Generating QR...' : 'Generate QR Code'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
