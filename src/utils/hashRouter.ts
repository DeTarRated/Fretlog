import type { NavTab } from '../types';

export interface AppRoute {
  nav: NavTab;
  tabId?: string;
}

const VALID_NAVS: readonly NavTab[] = ['plan', 'tabs', 'chords', 'studio'];

export function parseHash(rawHash: string): AppRoute {
  const cleaned = rawHash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { nav: 'plan' };
  }

  const segments = cleaned.split('/').filter(Boolean);
  const head = segments[0] as NavTab;

  if (!VALID_NAVS.includes(head)) {
    return { nav: 'plan' };
  }

  if (head === 'tabs' && segments[1]) {
    try {
      return { nav: 'tabs', tabId: decodeURIComponent(segments[1]) };
    } catch {
      return { nav: 'tabs', tabId: segments[1] };
    }
  }

  return { nav: head };
}

export function buildHash(nav: NavTab, tabId?: string): string {
  if (nav === 'tabs' && tabId) {
    return `#/tabs/${encodeURIComponent(tabId)}`;
  }
  return `#/${nav}`;
}
