import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  FileMusic,
  Grid2x2,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { INITIAL_TABS } from './data/tabs';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { ChordChangeRecord, GuitarTab, NavTab, PracticeLogEntry } from './types';
import { buildHash, parseHash, type AppRoute } from './utils/hashRouter';
import { ChordsView } from './components/ChordsView';
import { PracticeStudioView } from './components/PracticeStudioView';
import { StudyPlanView } from './components/StudyPlanView';
import { TabLibraryView } from './components/TabLibraryView';

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'plan', label: '学习路线', icon: BookOpen },
  { id: 'tabs', label: 'TAB 谱库', icon: FileMusic },
  { id: 'chords', label: '指型图谱', icon: Grid2x2 },
  { id: 'studio', label: '练习台', icon: SlidersHorizontal },
];

const INITIAL_LOGS: PracticeLogEntry[] = [
  {
    id: 'log-seed-1',
    date: '2026-12-05',
    item: 'Em7 → Cadd9 → G → Dsus4',
    bpm: 60,
    clean: 'mostly',
    issue: '切到 Dsus4 时食指落位略慢半拍',
    nextStep: '保持无名指与小指固定在 3 品不动，放慢单练 G ↔ Dsus4',
  },
];

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));
  const [darkMode, setDarkMode] = useLocalStorage<boolean>('fretlog:dark', false);
  const [completedDays, setCompletedDays] = useLocalStorage<string[]>('fretlog:days', []);
  const [completedChecks, setCompletedChecks] = useLocalStorage<string[]>('fretlog:checks', []);
  const [tabs, setTabs] = useLocalStorage<GuitarTab[]>('fretlog:tabs', INITIAL_TABS);
  const [logs, setLogs] = useLocalStorage<PracticeLogEntry[]>('fretlog:logs', INITIAL_LOGS);
  const [chordRecords, setChordRecords] = useLocalStorage<ChordChangeRecord[]>(
    'fretlog:chord-records',
    []
  );

  // Sync URL hash on initial visit and respond to browser Back/Forward
  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', buildHash(route.nav, route.tabId));
    }

    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nav: NavTab, tabId?: string, replace = false) => {
    const nextHash = buildHash(nav, tabId);
    setRoute({ nav, tabId });
    if (window.location.hash !== nextHash) {
      if (replace) {
        window.history.replaceState(null, '', nextHash);
      } else {
        window.location.hash = nextHash;
      }
    }
  }, []);

  const handleSelectTab = useCallback(
    (tabId: string, replace = false) => {
      navigate('tabs', tabId, replace);
    },
    [navigate]
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Sync newly added built-in tabs and upgrade previously cached built-in text entries to GP scores
  useEffect(() => {
    const knownKey = 'fretlog:known-builtins';
    let knownIds: Set<string>;
    try {
      const raw = window.localStorage.getItem(knownKey);
      knownIds = new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      knownIds = new Set();
    }

    const builtinGpMap = new Map(
      INITIAL_TABS.filter((t) => t.isBuiltin && t.format === 'gp').map((t) => [t.id, t])
    );

    setTabs((prev) => {
      let changed = false;
      const existingIds = new Set(prev.map((t) => t.id));
      let next = prev.map((t) => {
        const upgraded = builtinGpMap.get(t.id);
        if (upgraded && t.format !== 'gp') {
          changed = true;
          return { ...upgraded, favorite: t.favorite };
        }
        return t;
      });

      const missingBuiltins = INITIAL_TABS.filter(
        (t) => t.isBuiltin && !existingIds.has(t.id) && !knownIds.has(t.id)
      );
      if (missingBuiltins.length > 0) {
        changed = true;
        const chronoIdx = next.findIndex((t) => t.id === 'song-chronostasis');
        const insertAt = chronoIdx >= 0 ? chronoIdx + 1 : next.length;
        next = [...next.slice(0, insertAt), ...missingBuiltins, ...next.slice(insertAt)];
      }

      try {
        const updatedKnown = new Set([
          ...knownIds,
          ...INITIAL_TABS.filter((t) => t.isBuiltin).map((t) => t.id),
        ]);
        window.localStorage.setItem(knownKey, JSON.stringify([...updatedKnown]));
      } catch {
        // Ignore storage write errors
      }

      return changed ? next : prev;
    });
  }, [setTabs]);

  // Update document title dynamically for clean browser bookmarks & history
  useEffect(() => {
    const baseTitle = 'Fretlog — 电吉他学习志';
    if (route.nav === 'tabs' && route.tabId) {
      const matched = tabs.find((t) => t.id === route.tabId);
      if (matched) {
        document.title = `${matched.title} · ${baseTitle}`;
        return;
      }
    }
    const navLabels: Record<NavTab, string> = {
      plan: '学习路线',
      tabs: 'TAB 谱库',
      chords: '指型图谱',
      studio: '练习台',
    };
    document.title = `${navLabels[route.nav]} · ${baseTitle}`;
  }, [route, tabs]);

  const toggleDay = (id: string) => {
    setCompletedDays((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCheck = (id: string) => {
    setCompletedChecks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveTab = (tab: GuitarTab) => {
    setTabs((prev) => {
      const exists = prev.some((t) => t.id === tab.id);
      if (exists) {
        return prev.map((t) => (t.id === tab.id ? tab : t));
      }
      return [tab, ...prev];
    });
  };

  const handleDeleteTab = (id: string) => {
    setTabs((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (route.nav === 'tabs' && route.tabId === id) {
        navigate('tabs', next[0]?.id, true);
      }
      return next;
    });
  };

  const handleToggleFavorite = (id: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, favorite: !t.favorite } : t))
    );
  };

  const handleImportTabs = (imported: GuitarTab[]) => {
    setTabs((prev) => {
      const map = new Map(prev.map((t) => [t.id, t]));
      for (const item of imported) {
        if (item && typeof item.id === 'string' && typeof item.title === 'string') {
          map.set(item.id, item);
        }
      }
      return Array.from(map.values());
    });
  };

  const handleAddLog = (entry: PracticeLogEntry) => {
    setLogs((prev) => [entry, ...prev]);
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const handleAddChordRecord = (rec: ChordChangeRecord) => {
    setChordRecords((prev) => [rec, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      {/* Minimal Sticky Topbar */}
      <header className="sticky top-0 z-30 border-b bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* Wordmark */}
          <a
            href="#/plan"
            onClick={(e) => {
              e.preventDefault();
              navigate('plan');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src={`${import.meta.env.BASE_URL}favicon.svg`}
              alt=""
              className="h-7 w-7 rounded-md"
            />
            <div>
              <div className="font-serif-editorial text-xl leading-none tracking-tight text-[var(--ink)]">
                Fretlog
              </div>
              <div className="font-mono-tab text-[10px] tracking-wider text-[var(--ink-muted)]">
                ELECTRIC GUITAR JOURNAL
              </div>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-xl border bg-[var(--surface)] p-1 md:flex">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = route.nav === id;
              const href = buildHash(
                id,
                id === 'tabs' ? route.tabId ?? 'song-chronostasis' : undefined
              );
              return (
                <a
                  key={id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(
                      id,
                      id === 'tabs' ? route.tabId ?? 'song-chronostasis' : undefined
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </a>
              );
            })}
          </nav>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
            title={darkMode ? '切换浅色纸感模式' : '切换夜间练习深色模式'}
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{darkMode ? '纸感' : '夜间'}</span>
          </button>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex items-center justify-around border-t bg-[var(--surface)] px-2 py-1.5 md:hidden">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = route.nav === id;
            const href = buildHash(
              id,
              id === 'tabs' ? route.tabId ?? 'song-chronostasis' : undefined
            );
            return (
              <a
                key={id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(
                    id,
                    id === 'tabs' ? route.tabId ?? 'song-chronostasis' : undefined
                  );
                }}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 sm:px-6">
        {route.nav === 'plan' && (
          <StudyPlanView
            completedDays={completedDays}
            onToggleDay={toggleDay}
            completedChecks={completedChecks}
            onToggleCheck={toggleCheck}
            onNavigate={(nav) =>
              navigate(nav, nav === 'tabs' ? 'song-chronostasis' : undefined)
            }
            totalTabsCount={tabs.length}
          />
        )}

        {route.nav === 'tabs' && (
          <TabLibraryView
            tabs={tabs}
            darkMode={darkMode}
            selectedTabId={route.tabId}
            onSelectTab={handleSelectTab}
            onSaveTab={handleSaveTab}
            onDeleteTab={handleDeleteTab}
            onToggleFavorite={handleToggleFavorite}
            onImportTabs={handleImportTabs}
          />
        )}

        {route.nav === 'chords' && <ChordsView />}

        {route.nav === 'studio' && (
          <PracticeStudioView
            logs={logs}
            onAddLog={handleAddLog}
            onDeleteLog={handleDeleteLog}
            chordRecords={chordRecords}
            onAddChordRecord={handleAddChordRecord}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--ink-muted)] sm:flex-row sm:px-6">
          <span>Fretlog · guitar.yumemuy.top</span>
          <span className="font-mono-tab text-[11px]">
            本地自动保存 · 支持 #/tabs/&lt;id&gt; 书签直达
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
