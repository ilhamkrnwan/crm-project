/**
 * Navigation is now driven by the app registry in `app-config.ts`.
 * This file stays as a compatibility re-export for the Cmd+K bar and any
 * consumer that imports `navGroups` — the flat list of every app item.
 */
export { navGroups } from '@/config/app-config';
