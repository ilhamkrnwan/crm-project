export type ConnectorCategory = 'Messaging' | 'AI' | 'Payment' | 'Lainnya';

export type ConnectorField = {
  key: string;
  label: string;
  type: 'text' | 'password';
  placeholder: string;
};

export type Connector = {
  id: string;
  name: string;
  category: ConnectorCategory;
  description: string;
  icon: string;
  fields: ConnectorField[];
};

export const CATEGORIES: ConnectorCategory[] = ['Messaging', 'AI', 'Payment', 'Lainnya'];

export const CATALOG: Connector[] = [
  // Messaging
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Messaging',
    description: 'Balas chat pelanggan lewat WhatsApp Cloud API resmi.',
    icon: 'chat',
    fields: [
      { key: 'phoneNumberId', label: 'Phone Number ID', type: 'text', placeholder: '10987654321' },
      { key: 'accessToken', label: 'Access Token', type: 'password', placeholder: 'EAAG...' }
    ]
  },
  {
    id: 'telegram',
    name: 'Telegram Bot',
    category: 'Messaging',
    description: 'Terima dan kirim pesan melalui bot Telegram.',
    icon: 'send',
    fields: [
      { key: 'botToken', label: 'Bot Token', type: 'password', placeholder: '123456:ABC-DEF...' }
    ]
  },
  {
    id: 'instagram',
    name: 'Instagram DM',
    category: 'Messaging',
    description: 'Kelola direct message Instagram dari satu inbox.',
    icon: 'media',
    fields: [
      { key: 'pageId', label: 'Page ID', type: 'text', placeholder: '17841400000000000' },
      { key: 'accessToken', label: 'Access Token', type: 'password', placeholder: 'IGQV...' }
    ]
  },
  {
    id: 'messenger',
    name: 'Facebook Messenger',
    category: 'Messaging',
    description: 'Hubungkan halaman Facebook untuk membalas Messenger.',
    icon: 'chat',
    fields: [
      { key: 'pageId', label: 'Page ID', type: 'text', placeholder: '1029384756' },
      { key: 'accessToken', label: 'Page Access Token', type: 'password', placeholder: 'EAAB...' }
    ]
  },
  {
    id: 'email',
    name: 'Email (SMTP/IMAP)',
    category: 'Messaging',
    description: 'Kirim dan terima email lewat server SMTP dan IMAP.',
    icon: 'post',
    fields: [
      { key: 'host', label: 'SMTP Host', type: 'text', placeholder: 'smtp.gmail.com' },
      { key: 'username', label: 'Username', type: 'text', placeholder: 'cs@toko.com' },
      { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' }
    ]
  },
  // AI
  {
    id: 'openai',
    name: 'OpenAI',
    category: 'AI',
    description: 'Gunakan GPT untuk balasan otomatis dan ringkasan.',
    icon: 'sparkles',
    fields: [{ key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-...' }]
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'AI',
    description: 'Model Gemini untuk chatbot dan analisa percakapan.',
    icon: 'sparkles',
    fields: [{ key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'AIza...' }]
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    category: 'AI',
    description: 'Claude untuk penalaran panjang dan dukungan pelanggan.',
    icon: 'sparkles',
    fields: [{ key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-ant-...' }]
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    category: 'AI',
    description: 'Satu API key untuk mengakses banyak model AI.',
    icon: 'code',
    fields: [{ key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-or-...' }]
  },
  {
    id: 'ollama',
    name: 'Ollama (local)',
    category: 'AI',
    description: 'Jalankan model AI secara lokal tanpa biaya token.',
    icon: 'code',
    fields: [
      { key: 'baseUrl', label: 'Base URL', type: 'text', placeholder: 'http://localhost:11434' }
    ]
  },
  // Payment
  {
    id: 'midtrans',
    name: 'Midtrans',
    category: 'Payment',
    description: 'Terima pembayaran QRIS, VA, dan kartu via Midtrans.',
    icon: 'wallet',
    fields: [
      { key: 'serverKey', label: 'Server Key', type: 'password', placeholder: 'Mid-server-...' },
      { key: 'clientKey', label: 'Client Key', type: 'text', placeholder: 'Mid-client-...' }
    ]
  },
  {
    id: 'xendit',
    name: 'Xendit',
    category: 'Payment',
    description: 'Payment gateway untuk invoice, VA, dan e-wallet.',
    icon: 'wallet',
    fields: [
      { key: 'secretKey', label: 'Secret API Key', type: 'password', placeholder: 'xnd_...' }
    ]
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Payment',
    description: 'Pembayaran kartu global untuk pelanggan internasional.',
    icon: 'billing',
    fields: [
      { key: 'secretKey', label: 'Secret Key', type: 'password', placeholder: 'sk_live_...' },
      { key: 'publishableKey', label: 'Publishable Key', type: 'text', placeholder: 'pk_live_...' }
    ]
  },
  // Lainnya
  {
    id: 'webhook',
    name: 'Webhook',
    category: 'Lainnya',
    description: 'Kirim event CRM ke endpoint HTTP milikmu.',
    icon: 'code',
    fields: [
      { key: 'url', label: 'Webhook URL', type: 'text', placeholder: 'https://api.toko.com/hook' },
      { key: 'secret', label: 'Signing Secret', type: 'password', placeholder: 'opsional' }
    ]
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Lainnya',
    description: 'Kirim notifikasi order dan lead ke channel Slack.',
    icon: 'chat',
    fields: [
      {
        key: 'webhookUrl',
        label: 'Incoming Webhook URL',
        type: 'text',
        placeholder: 'https://hooks.slack.com/...'
      }
    ]
  }
];
