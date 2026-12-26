import React, { useMemo } from 'react';
import { CalendarDays, Plus, Pencil } from 'lucide-react';
import { MEAL_CATEGORIES, type AppScreen, type MealCategory } from '../db/types';
import type { AppStore } from '../store/useAppStore';
import {
  formatDateLocalized,
  formatFullDateLocalized,
  getTodayISO,
} from '../utils/dateUtils';

interface TodayScreenProps {
  store: AppStore;
  onNavigate: (screen: AppScreen) => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({ store, onNavigate }) => {
  const { t, lang } = store;
  const todayIso = useMemo(() => getTodayISO(), []);
  const plan = store.plansByDate.get(todayIso) ?? null;

  const grouped = useMemo(() => {
    const out: Record<MealCategory, Array<{ id: number; recipeId: number | null; name: string }>> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    };
    if (!plan) return out;
    const items = store.itemsByPlanId.get(plan.id) ?? [];
    for (const item of items) {
      out[item.mealCategory].push({
        id: item.id,
        recipeId: item.recipeId,
        name: store.getItemDisplayName(item),
      });
    }
    return out;
  }, [plan, store.itemsByPlanId, store.getItemDisplayName]);

  const totalCount =
    grouped.breakfast.length +
    grouped.lunch.length +
    grouped.dinner.length +
    grouped.snacks.length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="tabular-nums text-sm font-medium text-accent">
            {formatFullDateLocalized(todayIso, lang)}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-ink sm:text-3xl">
            {t.todayTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ name: 'planner', date: todayIso })}
          className="inline-flex min-h-[44px] whitespace-nowrap shrink-0 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          {totalCount > 0 ? (
            <>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {t.todayEditBtn}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.todayCreateBtn}
            </>
          )}
        </button>
      </div>

      {totalCount === 0 ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <CalendarDays className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-ink">{t.todayEmptyTitle}</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">{t.todayEmptyDesc}</p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'planner', date: todayIso })}
            className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.todayEmptyCta}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
          <div className="tabular-nums border-b border-line pb-3 text-base font-bold text-ink">
            {t.dateLabel}: {formatDateLocalized(todayIso, lang)}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {MEAL_CATEGORIES.map((meal) => {
              const items = grouped[meal.id];
              return (
                <section key={meal.id} className="space-y-2">
                  <h2 className="text-sm font-bold text-ink">{t.meals[meal.id]}:</h2>
                  {items.length === 0 ? (
                    <p className="text-sm text-ink-subtle">{t.todayMealEmpty}</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {items.map((item) => (
                        <li key={item.id} className="flex items-start gap-2 text-[15px]">
                          <span aria-hidden="true" className="text-ink-subtle">
                            -
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({
                                name: 'recipeDetail',
                                recipeId: item.recipeId,
                                fallbackName: item.name,
                              })
                            }
                            className="text-left font-medium text-accent hover:underline"
                          >
                            {item.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
