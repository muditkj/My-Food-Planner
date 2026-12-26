import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import type { AppStrings } from '../i18n/strings';
import type { AppLanguage } from '../i18n/transliteration';
import {
  addYearsISO,
  formatPartsToISO,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  getMonthNames,
  getShortWeekdays,
  getTodayISO,
  parseISODate,
} from '../utils/dateUtils';

interface HindiCalendarProps {
  lang: AppLanguage;
  t: AppStrings;
  selectedDate: string;
  plannedDatesSet: Set<string>;
  onSelectDate: (iso: string) => void;
}

export const HindiCalendar: React.FC<HindiCalendarProps> = ({
  lang,
  t,
  selectedDate,
  plannedDatesSet,
  onSelectDate,
}) => {
  const todayIso = useMemo(() => getTodayISO(), []);
  const months = useMemo(() => getMonthNames(lang), [lang]);
  const weekdays = useMemo(() => getShortWeekdays(lang), [lang]);
  const selectedParts = useMemo(
    () => parseISODate(selectedDate) ?? parseISODate(todayIso)!,
    [selectedDate, todayIso]
  );

  const [viewYear, setViewYear] = useState<number>(selectedParts.year);
  const [viewMonth, setViewMonth] = useState<number>(selectedParts.monthIndex);
  const [yearInput, setYearInput] = useState<string>(String(selectedParts.year));

  useEffect(() => {
    setViewYear(selectedParts.year);
    setViewMonth(selectedParts.monthIndex);
    setYearInput(String(selectedParts.year));
  }, [selectedParts.year, selectedParts.monthIndex]);

  const cells = useMemo(() => {
    const firstWeekday = getFirstWeekdayOfMonth(viewYear, viewMonth);
    const totalDays = getDaysInMonth(viewYear, viewMonth);
    const items: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      items.push({ day: null, iso: null });
    }
    for (let d = 1; d <= totalDays; d++) {
      items.push({ day: d, iso: formatPartsToISO(viewYear, viewMonth, d) });
    }
    return items;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear <= 1) return;
      const ny = viewYear - 1;
      setViewYear(ny);
      setViewMonth(11);
      setYearInput(String(ny));
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      const ny = Math.min(9999, viewYear + 1);
      setViewYear(ny);
      setViewMonth(0);
      setYearInput(String(ny));
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const commitYear = (raw: string) => {
    const num = parseInt(raw, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= 9999) {
      setViewYear(num);
      setYearInput(String(num));
    } else {
      setYearInput(String(viewYear));
    }
  };

  const shiftYear = (delta: number) => {
    const ny = Math.max(1, Math.min(9999, viewYear + delta));
    setViewYear(ny);
    setYearInput(String(ny));
  };

  const savedInCurrentMonth = useMemo(() => {
    const prefix = `${String(viewYear).padStart(4, '0')}-${String(viewMonth + 1).padStart(2, '0')}-`;
    let count = 0;
    for (const d of plannedDatesSet) {
      if (d.startsWith(prefix)) count++;
    }
    return count;
  }, [plannedDatesSet, viewYear, viewMonth]);

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDate(todayIso)}
            className="min-h-[38px] whitespace-nowrap shrink-0 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t.calendarToday}
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(addYearsISO(selectedDate, 1))}
            className="min-h-[38px] whitespace-nowrap shrink-0 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t.calendarPlus1Yr}
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(addYearsISO(selectedDate, 5))}
            className="min-h-[38px] whitespace-nowrap shrink-0 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t.calendarPlus5Yr}
          </button>
        </div>

        <label className="relative flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-2.5 text-xs text-ink-muted focus-within:ring-2 focus-within:ring-accent">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
          <span className="sr-only">{t.calendarPickDateSr}</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value && /^\d{4,}-\d{2}-\d{2}$/.test(e.target.value)) {
                onSelectDate(e.target.value);
              }
            }}
            className="tabular-nums bg-transparent text-xs font-medium text-ink focus:outline-none"
          />
        </label>
      </div>

      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label={t.calendarPrevMonth}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          <select
            aria-label={t.calendarSelectMonth}
            value={viewMonth}
            onChange={(e) => setViewMonth(Number(e.target.value))}
            className="min-h-[40px] rounded-xl border border-line-strong bg-surface px-3 py-1.5 text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {months.map((m, idx) => (
              <option key={m} value={idx}>
                {m}
              </option>
            ))}
          </select>

          <div className="flex items-center rounded-xl border border-line-strong bg-surface">
            <button
              type="button"
              onClick={() => shiftYear(-1)}
              aria-label={t.calendarPrevYear}
              className="flex h-10 w-8 items-center justify-center text-ink-muted hover:text-ink"
            >
              −
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={9999}
              aria-label={t.calendarYearInputAria}
              value={yearInput}
              onChange={(e) => {
                setYearInput(e.target.value);
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 9999 && e.target.value.length >= 4) {
                  setViewYear(parsed);
                }
              }}
              onBlur={() => commitYear(yearInput)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitYear(yearInput);
              }}
              className="tabular-nums w-16 bg-transparent text-center text-sm font-semibold text-ink focus:outline-none"
            />
            <button
              type="button"
              onClick={() => shiftYear(1)}
              aria-label={t.calendarNextYear}
              className="flex h-10 w-8 items-center justify-center text-ink-muted hover:text-ink"
            >
              +
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          aria-label={t.calendarNextMonth}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center">
        {weekdays.map((day) => (
          <div key={day} className="py-1.5 text-xs font-medium text-ink-subtle">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell.day || !cell.iso) {
            return <div key={`empty-${idx}`} className="h-11" />;
          }
          const isSelected = cell.iso === selectedDate;
          const isToday = cell.iso === todayIso;
          const hasPlan = plannedDatesSet.has(cell.iso);

          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onSelectDate(cell.iso!)}
              aria-pressed={isSelected}
              aria-label={`${cell.day} ${months[viewMonth]} ${viewYear}${hasPlan ? `, ${t.calendarSavedLegend}` : ''}`}
              className={`tabular-nums relative flex h-11 flex-col items-center justify-center rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                isSelected
                  ? 'bg-accent text-white font-semibold'
                  : isToday
                    ? 'bg-accent-soft text-accent font-semibold hover:opacity-90'
                    : hasPlan
                      ? 'bg-surface-muted text-ink font-semibold hover:bg-accent-soft'
                      : 'text-ink hover:bg-surface-muted'
              }`}
            >
              <span>{cell.day}</span>
              {hasPlan && (
                <span
                  aria-hidden="true"
                  className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                    isSelected ? 'bg-white' : 'bg-accent'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          <span>{t.calendarSavedLegend}</span>
        </div>
        <span className="tabular-nums">{t.calendarMonthlyCount(savedInCurrentMonth)}</span>
      </div>
    </div>
  );
};
