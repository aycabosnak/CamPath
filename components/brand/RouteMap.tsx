"use client";

/**
 * components/brand/RouteMap.tsx
 *
 * CamPath's signature element: the CEFR levels drawn as stations on one
 * route line, A1 → C1, with C2 shown as a dashed, not-yet-built
 * extension (honest about what doesn't exist). Each station links to
 * its level. If the learner has a Placement result, their recommended
 * station is marked "Your level".
 *
 * Wide screens get the drawn SVG line; narrow screens get the same
 * stations as a vertical list along a line (CSS decides which shows).
 * The line draws itself once on load; prefers-reduced-motion skips it.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { TEST_LEVELS } from "@/constants/testLevels";
import { useI18n } from "@/lib/i18n/client";
import { getRecommendedLevelSlug } from "@/services/testsService";

const LEVELS = TEST_LEVELS.filter((l) => l.cefr !== null);

// Station positions on a 1000 × 230 canvas: a gentle climb with one bend,
// so the line reads as a path upwards rather than a flat progress bar.
const POINTS: Array<[number, number]> = [
  [70, 170],
  [235, 150],
  [395, 160],
  [545, 118],
  [705, 96],
  [845, 64],
];
const C2: [number, number] = [948, 54];

function pathThrough(points: Array<[number, number]>): string {
  // Smooth curve: cubic segments with horizontal tangents at each station.
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M ${x} ${y}`;
      const [px, py] = points[i - 1];
      const dx = (x - px) / 2;
      return `C ${px + dx} ${py}, ${x - dx} ${y}, ${x} ${y}`;
    })
    .join(" ");
}

export function RouteMap({ animate = true }: { animate?: boolean }) {
  const [recommended, setRecommended] = useState<string | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    setRecommended(getRecommendedLevelSlug());
  }, []);

  const main = pathThrough(POINTS);
  const extension = pathThrough([POINTS[POINTS.length - 1], C2]);

  return (
    <nav aria-label={t.route.aria} className={animate ? "route-map route-map-animate" : "route-map"}>
      {/* ---------------- wide: drawn route ---------------- */}
      <svg className="route-map-svg" viewBox="0 0 1000 230" role="presentation">
        <path d={extension} className="route-line-future" />
        <path d={main} className="route-line" pathLength={1} />
        <g className="route-c2" transform={`translate(${C2[0]} ${C2[1]})`}>
          <circle r="9" className="route-station-future" />
          <text y="-20" textAnchor="middle" className="route-label-future">C2</text>
          <text y="34" textAnchor="middle" className="route-name">{t.route.notYet}</text>
        </g>
        {LEVELS.map((level, i) => {
          const [x, y] = POINTS[i];
          const isRec = level.slug === recommended;
          return (
            <a key={level.slug} href={`/tests/${level.slug}`} className="route-stop" style={{ ["--i" as string]: i }}>
              <title>{`${level.shortLabel} ${t.levelNames[level.slug] ?? level.title}`}</title>
              <circle cx={x} cy={y} r={isRec ? 15 : 12} className={isRec ? "route-station route-station-you" : "route-station"} />
              <text x={x} y={y - 26} textAnchor="middle" className="route-label">{level.shortLabel}</text>
              <text x={x} y={y + 36} textAnchor="middle" className="route-name">
                {(t.levelNames[level.slug] ?? level.title.replace(`${level.shortLabel} `, ""))}
              </text>
              {isRec && (
                <text x={x} y={y + 54} textAnchor="middle" className="route-you">{t.route.yourLevel}</text>
              )}
            </a>
          );
        })}
      </svg>

      {/* ---------------- narrow: vertical line ---------------- */}
      <ol className="route-list">
        {LEVELS.map((level) => {
          const isRec = level.slug === recommended;
          return (
            <li key={level.slug} className={isRec ? "route-list-item route-list-you" : "route-list-item"}>
              <Link href={`/tests/${level.slug}`} className="route-list-link">
                <span className="route-list-label">{level.shortLabel}</span>
                <span className="text-small">
                  {(t.levelNames[level.slug] ?? level.title.replace(`${level.shortLabel} `, ""))}
                  {isRec && <strong className="route-list-badge">{t.route.yourLevel}</strong>}
                </span>
              </Link>
            </li>
          );
        })}
        <li className="route-list-item route-list-future">
          <span className="route-list-label">C2</span>
          <span className="text-small text-ink-soft">{t.route.notYet}</span>
        </li>
      </ol>
    </nav>
  );
}
