import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Home,
  Settings,
  WifiOff,
} from 'lucide-react';
import { ToastBanner } from './components/ToastBanner';
import type { AppScreen } from './db/types';
import { useOnlineStatus } from './hooks/usePWA';
import type { AppLanguage } from './i18n/transliteration';
import { FoodPlannerScreen } from './screens/FoodPlannerScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RecipeDetailScreen } from './screens/RecipeDetailScreen';
import { RecipeMasterScreen } from './screens/RecipeMasterScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TodayScreen } from './screens/TodayScreen';
import { UpcomingPlansScreen } from './screens/UpcomingPlansScreen';
import { useAppStore } from './store/useAppStore';
import { getTodayISO } from './utils/dateUtils';

const MAX_HISTORY = 24;
const LANG_STORAGE_KEY = 'mera_bhojan_lang';

function readInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'hi' || saved === 'en') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<AppLanguage>(readInitialLanguage);
  const store = useAppStore(lang);
  const { t } = store;
  const isOnline = useOnlineStatus();
  const todayIso = useMemo(() => getTodayISO(), []);

  const [history, setHistory] = useState<AppScreen[]>([{ name: 'home' }]);
  const [plannerDate, setPlannerDate] = useState<string>(todayIso);
  const [masterCategoryId, setMasterCategoryId] = useState<number | null>(null);

  const currentScreen = history[history.length - 1];

  const handleChangeLang = useCallback((nextLang: AppLanguage) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
  }, [lang, t.pageTitle]);

  const navigate = useCallback((next: AppScreen) => {
    if (next.name === 'planner' && next.date) {
      setPlannerDate(next.date);
    }
    if (next.name === 'recipeMaster' && next.categoryId !== undefined) {
      setMasterCategoryId(next.categoryId);
    }

    setHistory((prev) => {
      const top = prev[prev.length - 1];
      if (
        next.name === 'home' ||
        next.name === 'today' ||
        next.name === 'upcoming' ||
        next.name === 'settings'
      ) {
        if (top.name === next.name) return prev;
        return [...prev.slice(-MAX_HISTORY + 1), next];
      }
      if (next.name === 'planner' && top.name === 'planner') {
        return [...prev.slice(0, -1), next];
      }
      if (next.name === 'recipeMaster' && top.name === 'recipeMaster') {
        return [...prev.slice(0, -1), next];
      }
      if (
        next.name === 'recipeDetail' &&
        top.name === 'recipeDetail' &&
        top.recipeId === next.recipeId
      ) {
        return prev;
      }
      return [...prev.slice(-MAX_HISTORY + 1), next];
    });

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) return [{ name: 'home' }];
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectTab = useCallback(
    (tabName: 'home' | 'planner' | 'recipeMaster' | 'upcoming' | 'settings') => {
      if (tabName === 'planner') {
        navigate({ name: 'planner', date: plannerDate });
      } else if (tabName === 'recipeMaster') {
        setMasterCategoryId(null);
        navigate({ name: 'recipeMaster', categoryId: null });
      } else {
        navigate({ name: tabName });
      }
    },
    [navigate, plannerDate]
  );

  const navItems: Array<{
    id: 'home' | 'planner' | 'recipeMaster' | 'upcoming' | 'settings';
    label: string;
    shortLabel: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: t.navHome, shortLabel: t.navHome, icon: Home },
    { id: 'planner', label: t.navPlanner, shortLabel: t.navPlannerShort, icon: CalendarDays },
    { id: 'recipeMaster', label: t.navMaster, shortLabel: t.navMasterShort, icon: BookOpen },
    { id: 'upcoming', label: t.navUpcoming, shortLabel: t.navUpcomingShort, icon: CalendarClock },
    { id: 'settings', label: t.navSettings, shortLabel: t.navSettings, icon: Settings },
  ];

  const isNavActive = (id: string) => {
    if (currentScreen.name === 'recipeDetail') return false;
    return currentScreen.name === id;
  };

  if (store.dbError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-center">
          <h1 className="text-lg font-bold text-danger">{t.dbErrorHeading}</h1>
          <p className="mt-2 text-sm text-ink-muted">{store.dbError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 hidden h-16 border-b border-line bg-surface/95 backdrop-blur-md lg:block">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-6">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="font-display whitespace-nowrap shrink-0 text-xl font-bold tracking-tight text-ink hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t.appName}
          </button>

          <nav className="flex items-center gap-6 text-sm font-medium" aria-label={t.mainNavAria}>
            {navItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors focus-visible:outline-none ${
                    active
                      ? 'border-accent font-semibold text-accent'
                      : 'border-transparent text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => navigate({ name: 'today' })}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              currentScreen.name === 'today'
                ? 'bg-accent-hover text-white'
                : 'bg-accent text-white hover:bg-accent-hover'
            }`}
          >
            {t.navToday}
          </button>
        </div>
      </header>

      {/* Mobile Compact Top Bar */}
      <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          {currentScreen.name !== 'home' && (
            <button
              type="button"
              onClick={goBack}
              aria-label={t.back}
              className="-ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink hover:bg-surface-muted"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="font-display truncate whitespace-nowrap text-lg font-bold text-ink"
          >
            {t.appName}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate({ name: 'today' })}
          className="min-h-[36px] whitespace-nowrap shrink-0 rounded-lg bg-accent-soft px-3 py-1 text-xs font-semibold text-accent"
        >
          {t.navToday}
        </button>
      </header>

      {!isOnline && (
        <div
          className="border-b border-warn/25 bg-warn-soft px-4 py-2 text-center text-xs font-medium text-warn"
          role="status"
        >
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            {t.offlineBanner}
          </span>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 sm:pt-7 lg:pb-12">
        {currentScreen.name === 'home' && (
          <HomeScreen store={store} onChangeLang={handleChangeLang} onNavigate={navigate} />
        )}

        {currentScreen.name === 'planner' && (
          <FoodPlannerScreen
            store={store}
            selectedDate={plannerDate}
            onChangeDate={setPlannerDate}
            onNavigate={navigate}
          />
        )}

        {currentScreen.name === 'recipeMaster' && (
          <RecipeMasterScreen
            store={store}
            initialCategoryId={masterCategoryId}
            onSelectCategory={(catId) => {
              setMasterCategoryId(catId);
              setHistory((prev) => {
                const top = prev[prev.length - 1];
                if (top.name === 'recipeMaster') {
                  return [...prev.slice(0, -1), { name: 'recipeMaster', categoryId: catId }];
                }
                return prev;
              });
            }}
            onNavigate={navigate}
          />
        )}

        {currentScreen.name === 'recipeDetail' && (
          <RecipeDetailScreen
            store={store}
            recipeId={currentScreen.recipeId}
            fallbackName={currentScreen.fallbackName}
            startEditing={currentScreen.startEditing}
            onBack={goBack}
          />
        )}

        {currentScreen.name === 'today' && (
          <TodayScreen store={store} onNavigate={navigate} />
        )}

        {currentScreen.name === 'upcoming' && (
          <UpcomingPlansScreen store={store} onNavigate={navigate} />
        )}

        {currentScreen.name === 'settings' && (
          <SettingsScreen store={store} onChangeLang={handleChangeLang} />
        )}
      </main>

      <nav
        aria-label={t.mobileNavAria}
        className="pb-safe tap-highlight-none fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid h-[60px] grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'font-semibold text-accent' : 'text-ink-subtle hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
                <span className="whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ToastBanner
        toast={store.toast}
        dismissLabel={t.dismissMessage}
        onDismiss={store.dismissToast}
      />
    </div>
  );
}
