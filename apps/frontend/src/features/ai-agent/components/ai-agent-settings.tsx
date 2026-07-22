'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';

const MODELS = [
  { value: 'gpt-4o', label: 'OpenAI · GPT-4o' },
  { value: 'gpt-4o-mini', label: 'OpenAI · GPT-4o mini' },
  { value: 'gemini-1.5-pro', label: 'Google · Gemini 1.5 Pro' },
  { value: 'claude-3-5-sonnet', label: 'Anthropic · Claude 3.5 Sonnet' },
  { value: 'llama3', label: 'Ollama · Llama 3 (lokal)' }
];

const CHANNELS = [
  { id: 'whatsapp', label: 'WhatsApp', icon: 'chat', connected: true },
  { id: 'telegram', label: 'Telegram', icon: 'send', connected: true },
  { id: 'instagram', label: 'Instagram DM', icon: 'media', connected: false },
  { id: 'email', label: 'Email', icon: 'post', connected: true },
  { id: 'webchat', label: 'Live chat', icon: 'chat', connected: false }
] as const;

const KNOWLEDGE = [
  { name: 'Katalog produk 2026.pdf', type: 'PDF', size: '2.4 MB', status: 'Terindeks' },
  { name: 'FAQ layanan pelanggan', type: 'FAQ', size: '38 entri', status: 'Terindeks' },
  { name: 'Kebijakan retur & garansi.docx', type: 'DOCX', size: '640 KB', status: 'Terindeks' },
  { name: 'https://tokobudi.id/bantuan', type: 'URL', size: '12 halaman', status: 'Menyinkron' }
];

function saved() {
  toast.success('Konfigurasi AI agent disimpan');
}

export default function AiAgentSettings() {
  const [enabled, setEnabled] = useState(true);
  const [name, setName] = useState('Asisten Toko Budi');
  const [model, setModel] = useState('gpt-4o');
  const [language, setLanguage] = useState('id');
  const [greeting, setGreeting] = useState(
    'Halo! Saya asisten virtual Toko Budi. Ada yang bisa saya bantu?'
  );

  const [systemPrompt, setSystemPrompt] = useState(
    'Kamu adalah asisten layanan pelanggan Toko Budi. Jawab ramah, singkat, dan akurat. Gunakan bahasa Indonesia. Jika tidak yakin, tawarkan untuk menghubungkan ke agen manusia.'
  );
  const [tone, setTone] = useState('ramah');
  const [role, setRole] = useState('Customer service & sales assistant');

  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState('1024');
  const [autoReply, setAutoReply] = useState(true);
  const [replyDelay, setReplyDelay] = useState('3');
  const [alwaysOn, setAlwaysOn] = useState(false);
  const [openHour, setOpenHour] = useState('08:00');
  const [closeHour, setCloseHour] = useState('21:00');
  const [handoff, setHandoff] = useState(true);
  const [handoffKeywords, setHandoffKeywords] = useState('komplain, refund, bicara dengan admin');
  const [escalateAfter, setEscalateAfter] = useState('5');

  const [channels, setChannels] = useState<Record<string, boolean>>({
    whatsapp: true,
    telegram: true,
    instagram: false,
    email: false,
    webchat: false
  });

  const [blockedTopics, setBlockedTopics] = useState('politik, SARA, informasi medis spesifik');
  const [escalateKeywords, setEscalateKeywords] = useState('ancaman, hukum, darurat');
  const [disclaimer, setDisclaimer] = useState(
    'Balasan ini dibuat oleh asisten AI dan dapat mengandung kesalahan.'
  );
  const [contentFilter, setContentFilter] = useState(true);

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <span className='bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg'>
            <Icons.sparkles className='size-5' />
          </span>
          <div>
            <div className='flex items-center gap-2'>
              <span className='font-medium'>{name}</span>
              <Badge variant={enabled ? 'default' : 'secondary'}>
                {enabled ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
            <span className='text-muted-foreground text-sm'>{MODELS.find((m) => m.value === model)?.label}</span>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <div className='flex items-center gap-2'>
            <Label htmlFor='enableAgent' className='text-sm'>Aktifkan agent</Label>
            <Switch id='enableAgent' checked={enabled} onCheckedChange={setEnabled} />
          </div>
          <Button onClick={saved}>Simpan perubahan</Button>
        </div>
      </div>

      <Tabs defaultValue='umum' className='w-full space-y-4'>
        <TabsList className='flex-wrap'>
          <TabsTrigger value='umum'>Umum</TabsTrigger>
          <TabsTrigger value='persona'>Persona</TabsTrigger>
          <TabsTrigger value='perilaku'>Perilaku</TabsTrigger>
          <TabsTrigger value='knowledge'>Knowledge base</TabsTrigger>
          <TabsTrigger value='channel'>Channel</TabsTrigger>
          <TabsTrigger value='guardrails'>Guardrails</TabsTrigger>
        </TabsList>

        <TabsContent value='umum'>
          <Card className='max-w-2xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Umum</CardTitle>
              <CardDescription>Identitas agent, model AI, dan bahasa.</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='agentName'>Nama agent</Label>
                <Input id='agentName' value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className='space-y-2'>
                <Label>Model AI</Label>
                <Select value={model} onValueChange={(v) => v && setModel(v)}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MODELS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className='text-muted-foreground text-xs'>
                  Model diambil dari provider AI yang terhubung di halaman Integrations.
                </p>
              </div>
              <div className='space-y-2'>
                <Label>Bahasa balasan</Label>
                <Select value={language} onValueChange={(v) => v && setLanguage(v)}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='id'>Indonesia</SelectItem>
                    <SelectItem value='en'>English</SelectItem>
                    <SelectItem value='auto'>Ikuti bahasa pelanggan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='greeting'>Sapaan pembuka</Label>
                <Textarea id='greeting' rows={2} value={greeting} onChange={(e) => setGreeting(e.target.value)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='persona'>
          <Card className='max-w-2xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Persona & instruksi</CardTitle>
              <CardDescription>Atur kepribadian dan aturan dasar agent.</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='role'>Peran</Label>
                <Input id='role' value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
              <div className='space-y-2'>
                <Label>Gaya bahasa</Label>
                <Select value={tone} onValueChange={(v) => v && setTone(v)}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='formal'>Formal</SelectItem>
                    <SelectItem value='ramah'>Ramah</SelectItem>
                    <SelectItem value='santai'>Santai</SelectItem>
                    <SelectItem value='profesional'>Profesional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='systemPrompt'>System prompt</Label>
                <Textarea
                  id='systemPrompt'
                  rows={7}
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                />
                <p className='text-muted-foreground text-xs'>{systemPrompt.length} karakter</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='perilaku'>
          <Card className='max-w-2xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Perilaku</CardTitle>
              <CardDescription>Kreativitas, auto-reply, jam kerja, dan handoff.</CardDescription>
            </CardHeader>
            <CardContent className='space-y-5'>
              <div className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <Label>Temperature</Label>
                  <span className='text-muted-foreground text-sm'>{temperature.toFixed(1)}</span>
                </div>
                <Slider
                  min={0}
                  max={2}
                  step={0.1}
                  value={[temperature]}
                  onValueChange={(v) => setTemperature(Array.isArray(v) ? v[0] : v)}
                />
                <p className='text-muted-foreground text-xs'>
                  Rendah = konsisten & faktual, tinggi = kreatif & bervariasi.
                </p>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='maxTokens'>Maks token balasan</Label>
                <Input
                  id='maxTokens'
                  type='number'
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(e.target.value)}
                  className='max-w-40'
                />
              </div>
              <div className='flex items-center justify-between gap-4 border-t pt-4'>
                <div className='grid gap-0.5'>
                  <span className='text-sm font-medium'>Balas otomatis</span>
                  <span className='text-muted-foreground text-sm'>Agent langsung menjawab pesan masuk.</span>
                </div>
                <Switch checked={autoReply} onCheckedChange={setAutoReply} />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='replyDelay'>Jeda sebelum membalas (detik)</Label>
                <Input
                  id='replyDelay'
                  type='number'
                  value={replyDelay}
                  onChange={(e) => setReplyDelay(e.target.value)}
                  className='max-w-40'
                />
              </div>
              <div className='flex items-center justify-between gap-4 border-t pt-4'>
                <div className='grid gap-0.5'>
                  <span className='text-sm font-medium'>Aktif 24/7</span>
                  <span className='text-muted-foreground text-sm'>Matikan untuk batasi jam operasional.</span>
                </div>
                <Switch checked={alwaysOn} onCheckedChange={setAlwaysOn} />
              </div>
              {!alwaysOn && (
                <div className='grid grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='openHour'>Buka</Label>
                    <Input id='openHour' type='time' value={openHour} onChange={(e) => setOpenHour(e.target.value)} />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='closeHour'>Tutup</Label>
                    <Input id='closeHour' type='time' value={closeHour} onChange={(e) => setCloseHour(e.target.value)} />
                  </div>
                </div>
              )}
              <div className='flex items-center justify-between gap-4 border-t pt-4'>
                <div className='grid gap-0.5'>
                  <span className='text-sm font-medium'>Alihkan ke manusia</span>
                  <span className='text-muted-foreground text-sm'>Eskalasi otomatis saat perlu.</span>
                </div>
                <Switch checked={handoff} onCheckedChange={setHandoff} />
              </div>
              {handoff && (
                <>
                  <div className='space-y-2'>
                    <Label htmlFor='handoffKeywords'>Kata kunci pemicu handoff</Label>
                    <Input
                      id='handoffKeywords'
                      value={handoffKeywords}
                      onChange={(e) => setHandoffKeywords(e.target.value)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='escalateAfter'>Alihkan setelah N balasan gagal</Label>
                    <Input
                      id='escalateAfter'
                      type='number'
                      value={escalateAfter}
                      onChange={(e) => setEscalateAfter(e.target.value)}
                      className='max-w-40'
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='knowledge'>
          <Card>
            <CardHeader className='flex-row items-center justify-between'>
              <div>
                <CardTitle className='text-lg'>Knowledge base</CardTitle>
                <CardDescription>Sumber pengetahuan yang dipakai agent untuk menjawab.</CardDescription>
              </div>
              <Button variant='outline' onClick={() => toast.success('Sumber ditambahkan')}>
                <Icons.add className='size-4' /> Tambah sumber
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sumber</TableHead>
                    <TableHead>Tipe</TableHead>
                    <TableHead>Ukuran</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className='w-10' />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KNOWLEDGE.map((k) => (
                    <TableRow key={k.name}>
                      <TableCell className='font-medium'>{k.name}</TableCell>
                      <TableCell>{k.type}</TableCell>
                      <TableCell className='text-muted-foreground'>{k.size}</TableCell>
                      <TableCell>
                        <Badge variant='secondary'>{k.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant='ghost'
                          size='icon'
                          onClick={() => toast.success('Sumber dihapus')}
                        >
                          <Icons.trash className='size-4' />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='channel'>
          <Card className='max-w-2xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Channel aktif</CardTitle>
              <CardDescription>Pilih channel tempat agent membalas otomatis.</CardDescription>
            </CardHeader>
            <CardContent className='divide-y'>
              {CHANNELS.map((ch) => {
                const Icon = Icons[ch.icon] ?? Icons.chat;
                return (
                  <div key={ch.id} className='flex items-center justify-between gap-4 py-3'>
                    <div className='flex items-center gap-3'>
                      <span className='bg-muted flex size-8 items-center justify-center rounded-lg'>
                        <Icon className='size-4' />
                      </span>
                      <div className='grid gap-0.5'>
                        <span className='text-sm font-medium'>{ch.label}</span>
                        <span className='text-muted-foreground text-xs'>
                          {ch.connected ? 'Terhubung' : 'Belum terhubung — hubungkan di Integrations'}
                        </span>
                      </div>
                    </div>
                    <Switch
                      checked={!!channels[ch.id]}
                      disabled={!ch.connected}
                      onCheckedChange={(v) => setChannels((s) => ({ ...s, [ch.id]: v }))}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='guardrails'>
          <Card className='max-w-2xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Guardrails</CardTitle>
              <CardDescription>Batasan dan keamanan balasan agent.</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='blockedTopics'>Topik terlarang</Label>
                <Textarea
                  id='blockedTopics'
                  rows={2}
                  value={blockedTopics}
                  onChange={(e) => setBlockedTopics(e.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='escalateKeywords'>Kata pemicu eskalasi</Label>
                <Input
                  id='escalateKeywords'
                  value={escalateKeywords}
                  onChange={(e) => setEscalateKeywords(e.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='disclaimer'>Disclaimer wajib</Label>
                <Textarea
                  id='disclaimer'
                  rows={2}
                  value={disclaimer}
                  onChange={(e) => setDisclaimer(e.target.value)}
                />
              </div>
              <div className='flex items-center justify-between gap-4 border-t pt-4'>
                <div className='grid gap-0.5'>
                  <span className='text-sm font-medium'>Filter konten sensitif</span>
                  <span className='text-muted-foreground text-sm'>Blokir balasan berisi konten tidak pantas.</span>
                </div>
                <Switch checked={contentFilter} onCheckedChange={setContentFilter} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
