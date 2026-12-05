import { useEffect } from 'react';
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
  const [activeNav, setActiveNav] = useLocalStorage<NavTab>('fretlog:nav', 'plan');
  const [darkMode, setDarkMode] = useLocalStorage<boolean>('fretlog:dark', false);
  const [completedDays, setCompletedDays] = useLocalStorage<string[]>('fretlog:days', []);
  const [completedChecks, setCompletedChecks] = useLocalStorage<string[]>('fretlog:checks', []);
  const [tabs, setTabs] = useLocalStorage<GuitarTab[]>('fretlog:tabs', INITIAL_TABS);
  const [logs, setLogs] = useLocalStorage<PracticeLogEntry[]>('fretlog:logs', INITIAL_LOGS);
  const [chordRecords, setChordRecords] = useLocalStorage<ChordChangeRecord[]>(
    'fretlog:chord-records',
    []
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Upgrade previously cached Chronostasis text entry to the built-in Guitar Pro 8 score
  useEffect(() => {
    const builtinChrono = INITIAL_TABS.find((t) => t.id === 'song-chronostasis');
    if (!builtinChrono) return;
    setTabs((prev) => {
      const existing = prev.find((t) => t.id === 'song-chronostasis');
      if (existing && existing.format !== 'gp') {
        return prev.map((t) => (t.id === 'song-chronostasis' ? builtinChrono : t));
      }
      return prev;
    });
  }, [setTabs]);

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
    setTabs((prev) => prev.filter((t) => t.id !== id));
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
          <button
            type="button"
            onClick={() => setActiveNav('plan')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-7 w-7 rounded-md" />
            <div>
              <div className="font-serif-editorial text-xl leading-none tracking-tight text-[var(--ink)]">
                Fretlog
              </div>
              <div className="font-mono-tab text-[10px] tracking-wider text-[var(--ink-muted)]">
                ELECTRIC GUITAR JOURNAL
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-xl border bg-[var(--surface)] p-1 md:flex">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeNav === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveNav(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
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
            const active = activeNav === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveNav(id)}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 sm:px-6">
        {activeNav === 'plan' && (
          <StudyPlanView
            completedDays={completedDays}
            onToggleDay={toggleDay}
            completedChecks={completedChecks}
            onToggleCheck={toggleCheck}
            onNavigate={setActiveNav}
            totalTabsCount={tabs.length}
          />
        )}

        {activeNav === 'tabs' && (
          <TabLibraryView
            tabs={tabs}
            darkMode={darkMode}
            onSaveTab={handleSaveTab}
            onDeleteTab={handleDeleteTab}
            onToggleFavorite={handleToggleFavorite}
            onImportTabs={handleImportTabs}
          />
        )}

        {activeNav === 'chords' && <ChordsView />}

        {activeNav === 'studio' && (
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
          <span>Fretlog · 个人电吉他学习志与 TAB 谱库</span>
          <span className="font-mono-tab text-[11px]">
            本地自动保存 · 纯静态构建，可随时部署至自定义域名
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
