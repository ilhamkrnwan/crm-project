import type { NavGroup } from '@/types';
import { Icons } from '@/components/icons';

/**
 * App registry — the modular "workspace" axis, ordered by importance.
 *
 * Separate from the Organization/Cabang axis (multi-tenant, Better Auth). Each
 * app owns its sidebar menus. Business apps sit at the top of the rail; the org
 * app (Members, Integrations, Settings, Audit) sits at the bottom.
 *
 * Menu urls keep the `/dashboard` prefix — AppSidebar rewrites it to the active
 * `/{orgSlug}` at render time.
 */

export interface AppDef {
  id: string;
  label: string;
  icon: keyof typeof Icons;
  /** Path segments (after orgSlug) that belong to this app — used for active state. */
  basePaths: string[];
  groups: NavGroup[];
}

export const businessApps: AppDef[] = [
  {
    id: 'crm',
    label: 'CRM',
    icon: 'teams',
    basePaths: ['overview', 'customers', 'deals', 'timeline', 'reports'],
    groups: [
      {
        label: 'CRM',
        items: [
          { title: 'Dashboard', url: '/dashboard/overview', icon: 'dashboard', shortcut: ['d', 'd'], items: [] },
          { title: 'Customers', url: '/dashboard/customers', icon: 'user', items: [] },
          { title: 'Deals & pipeline', url: '/dashboard/deals', icon: 'adjustments', items: [] },
          { title: 'Timeline', url: '/dashboard/timeline', icon: 'timeline', items: [] },
          { title: 'Reports', url: '/dashboard/reports', icon: 'report', items: [] }
        ]
      }
    ]
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: 'receipt',
    basePaths: ['orders', 'pos'],
    groups: [
      {
        label: 'Orders',
        items: [{ title: 'Orders', url: '/dashboard/orders', icon: 'receipt', items: [] }]
      },
      {
        label: 'Point of sale',
        items: [
          { title: 'Checkout', url: '/dashboard/pos', icon: 'cart', items: [] },
          { title: 'Sessions', url: '/dashboard/pos/sessions', icon: 'clock', items: [] }
        ]
      }
    ]
  },
  {
    id: 'products',
    label: 'Products',
    icon: 'package',
    basePaths: ['product', 'inventory', 'purchase-orders', 'suppliers'],
    groups: [
      {
        label: 'Catalog',
        items: [
          { title: 'Products', url: '/dashboard/product', icon: 'product', items: [] },
          { title: 'Inventory', url: '/dashboard/inventory', icon: 'warehouse', items: [] }
        ]
      },
      {
        label: 'Purchasing',
        items: [
          { title: 'Purchase orders', url: '/dashboard/purchase-orders', icon: 'clipboardList', items: [] },
          { title: 'Suppliers', url: '/dashboard/suppliers', icon: 'truck', items: [] }
        ]
      }
    ]
  },
  {
    id: 'chat',
    label: 'Chat',
    icon: 'chat',
    basePaths: ['chat', 'conversations'],
    groups: [
      {
        label: 'Omnichannel',
        items: [{ title: 'Inbox', url: '/dashboard/chat', icon: 'chat', shortcut: ['c', 'c'], items: [] }]
      }
    ]
  },
  {
    id: 'ai',
    label: 'AI Agent',
    icon: 'sparkles',
    basePaths: ['ai-agent'],
    groups: [
      {
        label: 'AI Agent',
        items: [{ title: 'Konfigurasi', url: '/dashboard/ai-agent', icon: 'sparkles', items: [] }]
      }
    ]
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: 'megaphone',
    basePaths: ['campaigns', 'broadcast'],
    groups: [
      {
        label: 'Marketing',
        items: [
          { title: 'Campaigns', url: '/dashboard/campaigns', icon: 'megaphone', items: [] },
          { title: 'Broadcast', url: '/dashboard/broadcast', icon: 'send', items: [] }
        ]
      }
    ]
  }
];

/** Org/Cabang app — lives at the bottom of the rail, not in the top app list. */
export const orgApp: AppDef = {
  id: 'org',
  label: 'Cabang',
  icon: 'settings',
  basePaths: ['users', 'integrations', 'settings', 'audit'],
  groups: [
    {
      label: 'Cabang',
      items: [
        { title: 'Members', url: '/dashboard/users', icon: 'teams', shortcut: ['u', 'u'], items: [] },
        { title: 'Integrations', url: '/dashboard/integrations', icon: 'plug', items: [] },
        { title: 'Settings', url: '/dashboard/settings', icon: 'settings', items: [] },
        { title: 'Audit logs', url: '/dashboard/audit', icon: 'history', items: [] }
      ]
    }
  ]
};

/** Shortcut icons pinned to the bottom of the rail (all open the org app). */
export const railBottom: { label: string; icon: keyof typeof Icons; url: string }[] = [
  { label: 'Integrations', icon: 'plug', url: '/dashboard/integrations' },
  { label: 'Settings', icon: 'settings', url: '/dashboard/settings' }
];

export const DEFAULT_APP_ID = 'crm';

const allApps = [...businessApps, orgApp];

export function getApp(id: string): AppDef | undefined {
  return allApps.find((a) => a.id === id);
}

/** Resolve which app owns the current path. Falls back to the default app. */
export function getActiveAppId(pathname: string, orgSlug?: string): string {
  const rest = orgSlug ? pathname.replace(`/${orgSlug}`, '') : pathname;
  const segment = rest.split('/').filter(Boolean)[0];
  if (!segment) return DEFAULT_APP_ID;
  const app = allApps.find((a) => a.basePaths.includes(segment));
  return app ? app.id : DEFAULT_APP_ID;
}

/** Flat list of every navigable item — used by the Cmd+K command palette. */
export const navGroups: NavGroup[] = allApps.flatMap((a) => a.groups);
