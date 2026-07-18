import { NavGroup } from '@/types';

/**
 * Navigation configuration with RBAC support
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        url: '/dashboard/overview',
        icon: 'dashboard',
        isActive: false,
        shortcut: ['d', 'd'],
        items: []
      },
      {
        title: 'Chat Inbox',
        url: '/dashboard/chat',
        icon: 'chat',
        shortcut: ['c', 'c'],
        isActive: false,
        items: []
      },
      {
        title: 'Kanban Board',
        url: '/dashboard/kanban',
        icon: 'kanban',
        shortcut: ['k', 'k'],
        isActive: false,
        items: []
      },
      {
        title: 'Team Members',
        url: '/dashboard/users',
        icon: 'teams',
        shortcut: ['u', 'u'],
        isActive: false,
        items: []
      }
    ]
  },
  {
    label: 'CRM',
    items: [
      {
        title: 'Customers',
        url: '/dashboard/coming-soon?feature=Customers',
        icon: 'user',
        isActive: false,
        items: []
      },
      {
        title: 'Deals & Pipelines',
        url: '/dashboard/coming-soon?feature=Deals%20and%20Pipelines',
        icon: 'adjustments',
        isActive: false,
        items: []
      },
      {
        title: 'Customer Timeline',
        url: '/dashboard/coming-soon?feature=Customer%20Timeline',
        icon: 'post',
        isActive: false,
        items: []
      }
    ]
  },
  {
    label: 'Products & Inventory',
    items: [
      {
        title: 'Product Catalog',
        url: '/dashboard/coming-soon?feature=Product%20Catalog',
        icon: 'product',
        isActive: false,
        items: []
      },
      {
        title: 'Inventory & Stock',
        url: '/dashboard/coming-soon?feature=Inventory%20and%20Stock',
        icon: 'workspace',
        isActive: false,
        items: []
      }
    ]
  },
  {
    label: 'Transactions',
    items: [
      {
        title: 'Orders',
        url: '/dashboard/coming-soon?feature=Orders',
        icon: 'billing',
        isActive: false,
        items: []
      },
      {
        title: 'Purchase Orders',
        url: '/dashboard/coming-soon?feature=Purchase%20Orders',
        icon: 'page',
        isActive: false,
        items: []
      }
    ]
  },
  {
    label: 'System Settings',
    items: [
      {
        title: 'Settings',
        url: '/dashboard/settings',
        icon: 'settings',
        isActive: false,
        items: []
      },
      {
        title: 'Audit Logs',
        url: '/dashboard/coming-soon?feature=System%20Audit%20Logs',
        icon: 'code',
        isActive: false,
        items: []
      }
    ]
  }
];
