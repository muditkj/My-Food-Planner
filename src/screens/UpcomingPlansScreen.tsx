import React, { useMemo, useState } from 'react';
import { CalendarDays, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { MEAL_CATEGORIES, type AppScreen } from '../db/types';
import type { AppStore } from '../store/useAppStore';
import {
  formatDateLocalized,
  formatFullDateLocalized,
  formatRelativeLabelLocalized,
  getTodayISO,
} from '../utils/dateUtils';

interface UpcomingPlansScreenProps {
  store: AppStore;
  onNavigate: (screen: AppScreen) => void;
}

type PlanTab = 'upcoming' | 'past' | 'all';

export const UpcomingPlansScreen: React.FC<UpcomingPlansScreenProps> = ({
  store,
  onNavigate,
}) => {
  const { t, lang, matchesRecipe } = store;
  const todayIso = useMemo(() => getTodayISO(), []);
  const [tab, setTab] = useState<PlanTab>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTargetDate, setDeleteTargetDate] = useState<string | null>(null);

  const filteredPlans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = store.foodPlans.filter((plan) => {
      if (tab === 'upcoming' && plan.planningDate < todayIso) return false;
      if (tab === 'past' && plan.planningDate >= todayIso) return false;
      if (!q) return true;
      const dateLabel = formatFullDateLocalized(plan.planningDate, lang).toLowerCase();
      if (dateLabel.includes(q) || plan.planningDate.includes(q)) return true;
      const items = store.itemsByPlanId.get(plan.id) ?? [];
      return items.some((i) => matchesRecipe(i.recipeNameSnapshot, q) || matchesRecipe(store.getItemDisplayName(i), q));
    });

    if (tab === 'past') {
      return [...list].sort((a, b) => b.planningDate.localeCompare(a.planningDate));
    }
    return list;
  }, [store.foodPlans, store.itemsByPlanId, store.getItemDisplayName, matchesRecipe, tab, todayIso, searchQuery, lang]);

  const upcomingCount = useMemo(
    () => store.foodPlans.filter((p) => p.planningDate >= todayIso).length,
    [store.foodPlans, todayIso]
  );
  const pastCount = store.foodPlans.length - upcomingCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            {t.upcomingTitle}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{t.upcomingSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ name: 'planner', date: todayIso })}
          className="inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t.upcomingAddNew}
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 self-start rounded-xl bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => setTab('upcoming')}
            className={`tabular-nums min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              tab === 'upcoming'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.tabUpcoming(upcomingCount)}
          </button>
          <button
            type="button"
            onClick={() => setTab('past')}
            className={`tabular-nums min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              tab === 'past'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.tabPast(pastCount)}
          </button>
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`tabular-nums min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              tab === 'all'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.tabAll(store.foodPlans.length)}
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.upcomingSearchPlaceholder}
            className="min-h-[42px] w-full rounded-xl border border-line-strong bg-surface pl-9 pr-8 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.clearSearch}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle hover:bg-surface-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {filteredPlans.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-ink-subtle">
            <CalendarDays className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 text-base font-semibold text-ink">
            {searchQuery.trim()
              ? t.upcomingEmptySearch
              : tab === 'upcoming'
                ? t.upcomingEmptyList
                : tab === 'past'
                  ? t.pastEmptyList
                  : t.allEmptyList}
          </p>
          {!searchQuery.trim() && (
            <button
              type="button"
              onClick={() => onNavigate({ name: 'planner', date: todayIso })}
              className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.heroPrimaryCta}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPlans.map((plan) => {
            const items = store.itemsByPlanId.get(plan.id) ?? [];
            const relative = formatRelativeLabelLocalized(plan.planningDate, todayIso, lang);
            const dateDisplay = formatDateLocalized(plan.planningDate, lang);

            return (
              <article
                key={plan.id}
                className="rounded-2xl border border-line bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="tabular-nums text-lg font-bold text-ink">
                        {t.dateLabel}: {dateDisplay}
                      </h2>
                      {relative && (
                        <span className="text-xs font-semibold text-accent">· {relative}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {formatFullDateLocalized(plan.planningDate, lang)} · {t.itemsCount(items.length)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ name: 'planner', date: plan.planningDate })
                      }
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 text-xs font-medium text-ink hover:bg-surface-muted"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.edit}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetDate(plan.planningDate)}
                      aria-label={t.deleteDatePlanAria(dateDisplay)}
                      className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-line bg-surface text-danger hover:bg-danger-soft"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {MEAL_CATEGORIES.map((meal) => {
                    const mealItems = items.filter((i) => i.mealCategory === meal.id);
                    if (mealItems.length === 0) {
                      return (
                        <div key={meal.id}>
                          <div className="text-xs font-semibold text-ink-subtle">
                            {t.meals[meal.id]}
                          </div>
                          <div className="mt-1 text-sm text-ink-subtle">—</div>
                        </div>
                      );
                    }
                    return (
                      <div key={meal.id}>
                        <div className="text-xs font-semibold text-ink-subtle">
                          {t.meals[meal.id]}:
                        </div>
                        <ul className="mt-1 space-y-1">
                          {mealItems.map((item) => (
                            <li key={item.id} className="text-sm">
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({
                                    name: 'recipeDetail',
                                    recipeId: item.recipeId,
                                    fallbackName: store.getItemDisplayName(item),
                                  })
                                }
                                className="text-left font-medium text-accent hover:underline"
                              >
                                {store.getItemDisplayName(item)}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTargetDate)}
        title={t.deletePlanTitle}
        description={
          deleteTargetDate ? t.deletePlanDesc(formatDateLocalized(deleteTargetDate, lang)) : ''
        }
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        danger
        onCancel={() => setDeleteTargetDate(null)}
        onConfirm={async () => {
          if (deleteTargetDate) {
            await store.deleteFoodPlanByDate(deleteTargetDate);
          }
          setDeleteTargetDate(null);
        }}
      />
    </div>
  );
};
