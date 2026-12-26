import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  BookOpen,
  Utensils,
  CalendarClock,
  Settings,
  Search,
  ChevronRight,
  X,
  Plus,
} from 'lucide-react';
import { MEAL_CATEGORIES, type AppScreen, type MealCategory } from '../db/types';
import type { AppLanguage } from '../i18n/transliteration';
import type { AppStore } from '../store/useAppStore';
import { formatFullDateLocalized, getTodayISO } from '../utils/dateUtils';
import heroImage from '../assets/images/home_thali_hero_1798301146803.jpg';

interface HomeScreenProps {
  store: AppStore;
  onChangeLang: (lang: AppLanguage) => void;
  onNavigate: (screen: AppScreen) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  store,
  onChangeLang,
  onNavigate,
}) => {
  const { t, lang, getRecipeLabel, getCategoryLabel, matchesRecipe } = store;
  const todayIso = useMemo(() => getTodayISO(), []);
  const [searchQuery, setSearchQuery] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const todayPlan = store.plansByDate.get(todayIso);
  const todayItems = useMemo(() => {
    if (!todayPlan) return [];
    return store.itemsByPlanId.get(todayPlan.id) ?? [];
  }, [todayPlan, store.itemsByPlanId]);

  const todayByMeal = useMemo(() => {
    const grouped: Record<MealCategory, typeof todayItems> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    };
    for (const item of todayItems) {
      grouped[item.mealCategory].push(item);
    }
    return grouped;
  }, [todayItems]);

  const upcomingCount = useMemo(() => {
    return store.foodPlans.filter((p) => p.planningDate >= todayIso).length;
  }, [store.foodPlans, todayIso]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return store.activeRecipes.filter((r) => matchesRecipe(r.name, searchQuery)).slice(0, 12);
  }, [searchQuery, store.activeRecipes, matchesRecipe]);

  const menuCards: Array<{
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    onClick: () => void;
  }> = [
    {
      title: t.navPlanner,
      subtitle: t.cardPlannerSub,
      icon: CalendarDays,
      onClick: () => onNavigate({ name: 'planner', date: todayIso }),
    },
    {
      title: t.navMaster,
      subtitle: t.cardMasterSub(store.categories.length, store.activeRecipes.length),
      icon: BookOpen,
      onClick: () => onNavigate({ name: 'recipeMaster', categoryId: null }),
    },
    {
      title: t.navToday,
      subtitle:
        todayItems.length > 0 ? t.cardTodaySubPlanned(todayItems.length) : t.cardTodaySubEmpty,
      icon: Utensils,
      onClick: () => onNavigate({ name: 'today' }),
    },
    {
      title: t.navUpcoming,
      subtitle:
        upcomingCount > 0 ? t.cardUpcomingSubPlanned(upcomingCount) : t.cardUpcomingSubEmpty,
      icon: CalendarClock,
      onClick: () => onNavigate({ name: 'upcoming' }),
    },
    {
      title: t.navSettings,
      subtitle: t.cardSettingsSub,
      icon: Settings,
      onClick: () => onNavigate({ name: 'settings' }),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Split Hero */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="tabular-nums text-sm font-medium text-accent">
                {formatFullDateLocalized(todayIso, lang)}
              </p>

              {/* Clean language switcher inside workspace */}
              <div
                className="flex items-center gap-0.5 rounded-lg bg-surface-muted p-0.5"
                role="group"
                aria-label={t.languageLabel}
              >
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`min-h-[30px] whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                    lang === 'en'
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('hi')}
                  aria-pressed={lang === 'hi'}
                  className={`min-h-[30px] whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                    lang === 'hi'
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>

            <h1 className="font-display mt-3 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              {t.heroTitle}
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-muted">
              {t.heroSubtitle}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'planner', date: todayIso })}
              className="inline-flex min-h-[48px] whitespace-nowrap shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.heroPrimaryCta}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'recipeMaster', categoryId: null })}
              className="inline-flex min-h-[48px] whitespace-nowrap shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t.heroSecondaryCta}
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-line bg-surface-muted lg:col-span-5">
          {!imgFailed ? (
            <img
              src={heroImage}
              alt={t.heroImgAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-full"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full flex-col items-center justify-center bg-accent-soft p-8 text-center lg:h-full">
              <Utensils className="h-10 w-10 text-accent" aria-hidden="true" />
              <p className="mt-3 text-base font-semibold text-ink">{t.appName}</p>
            </div>
          )}
        </div>
      </section>

      {/* Summary Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-line bg-surface px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="tabular-nums text-2xl font-bold text-ink">{store.activeRecipes.length}</div>
          <div className="mt-0.5 text-xs text-ink-muted">{t.statTotalRecipes}</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="tabular-nums text-2xl font-bold text-ink">{store.categories.length}</div>
          <div className="mt-0.5 text-xs text-ink-muted">{t.statCategories}</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="tabular-nums text-2xl font-bold text-ink">{store.foodPlans.length}</div>
          <div className="mt-0.5 text-xs text-ink-muted">{t.statSavedPlans}</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="tabular-nums text-2xl font-bold text-accent">{upcomingCount}</div>
          <div className="mt-0.5 text-xs text-ink-muted">{t.statUpcomingDays}</div>
        </div>
      </section>

      {/* Instant Global Recipe Search */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <label htmlFor="home-global-search" className="mb-2 block text-sm font-semibold text-ink">
          {t.homeSearchLabel}
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            id="home-global-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.homeSearchPlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-line-strong bg-canvas pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.clearSearch}
              className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="mt-3 divide-y divide-line border-t border-line pt-2">
            {searchResults.length === 0 ? (
              <p className="py-4 text-center text-sm text-ink-muted">
                {t.homeSearchEmpty(searchQuery.trim())}
              </p>
            ) : (
              searchResults.map((recipe) => {
                const rawCat = store.categoriesById.get(recipe.categoryId)?.name ?? '';
                const catName = getCategoryLabel(rawCat);
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => onNavigate({ name: 'recipeDetail', recipeId: recipe.id })}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-surface-muted"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[15px] font-medium text-ink">
                        {getRecipeLabel(recipe.name)}
                      </div>
                      <div className="text-xs text-ink-subtle">{catName}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                  </button>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* Main 5 Dashboard Options */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-ink">{t.mainMenuTitle}</h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {menuCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="group flex min-h-[104px] items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-5 text-left transition-colors hover:border-line-strong hover:bg-surface-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-base font-semibold text-ink">{card.title}</div>
                    <div className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {card.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="mt-1 h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Glance at Today's Meals */}
      {todayItems.length > 0 && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
            <div>
              <h2 className="text-base font-semibold text-ink">{t.todayOverviewTitle}</h2>
              <p className="mt-0.5 text-xs text-ink-muted">{t.todayOverviewHint}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'planner', date: todayIso })}
              className="min-h-[38px] whitespace-nowrap shrink-0 rounded-lg border border-line-strong px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
            >
              {t.changePlan}
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MEAL_CATEGORIES.map((meal) => {
              const list = todayByMeal[meal.id];
              return (
                <div key={meal.id} className="space-y-1.5">
                  <div className="text-xs font-semibold text-ink-subtle">{t.meals[meal.id]}</div>
                  {list.length === 0 ? (
                    <div className="text-sm text-ink-subtle">—</div>
                  ) : (
                    <ul className="space-y-1">
                      {list.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({
                                name: 'recipeDetail',
                                recipeId: item.recipeId,
                                fallbackName: store.getItemDisplayName(item),
                              })
                            }
                            className="text-left text-sm font-medium text-accent hover:underline"
                          >
                            {store.getItemDisplayName(item)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
