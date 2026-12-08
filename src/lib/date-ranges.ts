export interface DateRanges {
  todayStart: Date;
  now: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  thisMonthStart: Date;
}

/**
 * Computes consistent local-timezone boundaries for dashboard revenue queries.
 * Week starts on Monday 00:00:00.000.
 */
export function getDashboardDateRanges(reference = new Date()): DateRanges {
  const now = new Date(reference);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(todayStart.getDate() - 1);

  // JS getDay(): 0=Sun, 1=Mon, ..., 6=Sat -> Monday offset
  const dayOfWeek = todayStart.getDay();
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(todayStart.getDate() - daysSinceMonday);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(thisWeekStart.getDate() - 7);

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  return {
    todayStart,
    now,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
    thisMonthStart,
  };
}
