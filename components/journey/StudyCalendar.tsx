/**
 * components/journey/StudyCalendar.tsx
 *
 * The last twelve weeks as a grid of days, filled where the learner
 * studied. Shows rhythm without turning it into a streak to protect.
 */
const WEEKS = 12;
const DAY_LABELS = ["Mon", "", "Wed", "", "Fri", "", ""];

/** Study dates are stored as UTC calendar days; cells sit at local noon
 *  so the conversion lands on the same day in every common time zone. */
function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function StudyCalendar({ dates }: { dates: string[] }) {
  const studied = new Set(dates);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  // Start on the Monday WEEKS-1 weeks before this week's Monday.
  const mondayOffset = (today.getDay() + 6) % 7;
  const start = new Date(today);
  start.setDate(today.getDate() - mondayOffset - (WEEKS - 1) * 7);

  const weeks: { date: Date; key: string; future: boolean }[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      week.push({ date, key: iso(date), future: date > today });
    }
    weeks.push(week);
  }
  const inRange = weeks.flat().filter((c) => !c.future && studied.has(c.key)).length;

  return (
    <figure className="cal">
      <div className="cal-grid" role="img" aria-label={`Studied on ${inRange} days in the last ${WEEKS} weeks`}>
        <div className="cal-days" aria-hidden="true">
          {DAY_LABELS.map((label, i) => <span key={i}>{label}</span>)}
        </div>
        {weeks.map((week, w) => (
          <div key={w} className="cal-week" aria-hidden="true">
            {week.map((cell) => (
              <span
                key={cell.key}
                title={cell.future ? undefined : `${cell.key}${studied.has(cell.key) ? ": studied" : ""}`}
                className={cell.future ? "cal-cell cal-future" : studied.has(cell.key) ? "cal-cell cal-on" : "cal-cell"}
              />
            ))}
          </div>
        ))}
      </div>
      <figcaption className="text-small text-ink-soft mt-3">
        {inRange} {inRange === 1 ? "day" : "days"} of study in the last {WEEKS} weeks
      </figcaption>
    </figure>
  );
}
