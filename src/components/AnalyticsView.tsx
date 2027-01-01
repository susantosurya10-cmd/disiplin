import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { TrackerState } from '../types/habit';
import { formatFullDate, getPastDateKeys } from '../utils/dateUtils';
import {
  computeActivityStats,
  computeAverageRate,
  computeDailyCompletion,
  computeDailySeries,
  computePerfectDayStreak,
} from '../utils/habitLogic';

type RangeOption = 7 | 14 | 30;
type ChartMode = 'bar' | 'area';

interface AnalyticsViewProps {
  state: TrackerState;
  todayKey: string;
  onAddActivity: () => void;
}

export function AnalyticsView({
  state,
  todayKey,
  onAddActivity,
}: AnalyticsViewProps) {
  const [range, setRange] = useState<RangeOption>(14);
  const [chartMode, setChartMode] = useState<ChartMode>('bar');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredHeatKey, setHoveredHeatKey] = useState<string | null>(null);

  const series = useMemo(
    () => computeDailySeries(state, todayKey, range),
    [state, todayKey, range]
  );
  const avgRate = useMemo(() => computeAverageRate(series), [series]);
  const perfectDaysInRange = useMemo(
    () => series.filter((d) => d.total > 0 && d.completed === d.total).length,
    [series]
  );
  const totalCheckIns = useMemo(
    () => series.reduce((acc, d) => acc + d.completed, 0),
    [series]
  );
  const perfectStreak = useMemo(
    () => computePerfectDayStreak(state, todayKey),
    [state, todayKey]
  );

  // Per-activity 30-day ranking
  const activityRows = useMemo(() => {
    return state.activities
      .map((act) => ({
        activity: act,
        stats: computeActivityStats(state, act.id, todayKey),
      }))
      .sort((a, b) => b.stats.rateLast30 - a.stats.rateLast30);
  }, [state, todayKey]);

  // 12-week heatmap (84 days = 12 columns x 7 rows)
  const heatmapDays = useMemo(() => getPastDateKeys(todayKey, 84), [todayKey]);
  const heatmapColumns = useMemo(() => {
    const cols: string[][] = [];
    for (let i = 0; i < heatmapDays.length; i += 7) {
      cols.push(heatmapDays.slice(i, i + 7));
    }
    return cols;
  }, [heatmapDays]);

  const activePoint = hoveredIdx !== null ? series[hoveredIdx] : series[series.length - 1];
  const activeHeatStats = hoveredHeatKey
    ? computeDailyCompletion(state, hoveredHeatKey)
    : null;

  // SVG dimensions for responsive area chart
  const svgW = 720;
  const svgH = 220;
  const padL = 36;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const chartW = svgW - padL - padR;
  const chartH = svgH - padT - padB;

  const linePoints = useMemo(() => {
    if (series.length === 0) return [];
    return series.map((item, idx) => {
      const x =
        series.length === 1
          ? padL + chartW / 2
          : padL + (idx / (series.length - 1)) * chartW;
      const y = padT + chartH - (item.percentage / 100) * chartH;
      return { x, y, item };
    });
  }, [series, chartW, chartH]);

  const areaPath = useMemo(() => {
    if (linePoints.length === 0) return '';
    const first = linePoints[0];
    const last = linePoints[linePoints.length - 1];
    const base = padT + chartH;
    const strokeD = linePoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    return `${strokeD} L ${last.x.toFixed(1)} ${base} L ${first.x.toFixed(1)} ${base} Z`;
  }, [linePoints, chartH]);

  const linePath = useMemo(() => {
    return linePoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
  }, [linePoints]);

  function getHeatClass(percentage: number, total: number): string {
    if (total === 0 || percentage === 0) return 'bg-[#171B22]';
    if (percentage < 35) return 'bg-emerald-950/90';
    if (percentage < 65) return 'bg-emerald-800/80';
    if (percentage < 100) return 'bg-emerald-600/85';
    return 'bg-emerald-400';
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#F1F3F5]">
            Grafik Pencapaian
          </h1>
          <p className="text-sm text-[#98A1AE]">
            Pantau pola konsistensi harian, hari tuntas penuh, dan perkembangan setiap kegiatan.
          </p>
        </div>

        {/* Range & mode controls */}
        <div className="flex flex-wrap items-center gap-2 self-start">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#12151A] border border-[#20252E]">
            {([7, 14, 30] as RangeOption[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setRange(opt);
                  setHoveredIdx(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  range === opt
                    ? 'bg-[#222833] text-[#F1F3F5]'
                    : 'text-[#8B95A5] hover:text-[#D6DCE5]'
                }`}
              >
                {opt} Hari
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#12151A] border border-[#20252E]">
            {(
              [
                { id: 'bar', label: 'Batang' },
                { id: 'area', label: 'Area' },
              ] as { id: ChartMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setChartMode(m.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMode === m.id
                    ? 'bg-[#222833] text-[#F1F3F5]'
                    : 'text-[#8B95A5] hover:text-[#D6DCE5]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Summary KPI row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-5 border-y border-[#20252E]">
        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">Rata-rata {range} hari</p>
          <p className="font-mono text-2xl font-semibold text-[#F1F3F5] tabular-nums">
            {avgRate}%
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">Total centang selesai</p>
          <p className="font-mono text-2xl font-semibold text-[#F1F3F5] tabular-nums">
            {totalCheckIns}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">Hari tuntas 100%</p>
          <p className="font-mono text-2xl font-semibold text-[#F1F3F5] tabular-nums">
            {perfectDaysInRange}
            <span className="text-sm font-normal text-[#7E8796] ml-1.5">/{range} hr</span>
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#8590A0]">Runtunan penuh saat ini</p>
          <p className="font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            {perfectStreak}{' '}
            <span className="text-sm font-normal text-[#7E8796]">hari</span>
          </p>
        </div>
      </section>

      {state.activities.length === 0 ? (
        <div className="rounded-xl bg-[#12151A] border border-[#20252E] px-6 py-14 text-center space-y-4">
          <p className="text-sm text-[#98A1AE]">
            Belum ada kegiatan untuk ditampilkan dalam grafik pencapaian.
          </p>
          <button
            type="button"
            onClick={onAddActivity}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F1F3F5] text-[#0B0D10] px-4 py-2 text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      ) : (
        <>
          {/* Main Trend Chart */}
          <section className="rounded-xl bg-[#12151A] border border-[#20252E] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#F1F3F5]">
                Persentase Penyelesaian Harian ({range} Hari Terakhir)
              </h2>
              {activePoint && (
                <p className="text-xs text-[#98A1AE] tabular-nums">
                  <span className="text-[#D6DCE5] font-medium">{activePoint.label}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>
                    {activePoint.completed}/{activePoint.total} kegiatan
                  </span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="font-mono text-emerald-400 font-semibold">
                    {activePoint.percentage}%
                  </span>
                </p>
              )}
            </div>

            {chartMode === 'bar' ? (
              <div
                className="w-full overflow-x-auto pt-3 pb-1"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <div className="min-w-[420px]">
                  <div className="relative h-[204px] flex items-end gap-1.5 sm:gap-2 pl-11 pr-1 border-b border-[#20252E]">
                    {/* Reference horizontal gridlines with vertical-centered labels */}
                    {[100, 50, 0].map((val) => (
                      <div
                        key={val}
                        className="absolute left-0 right-0 flex items-center translate-y-1/2 pointer-events-none"
                        style={{ bottom: `${val}%` }}
                      >
                        <span className="font-mono text-[10px] text-[#7E8796] w-9 text-right pr-2.5 tabular-nums leading-none">
                          {val}%
                        </span>
                        <div
                          className={`flex-1 ${
                            val === 0 ? '' : 'border-t border-dashed border-[#20252E]'
                          }`}
                        />
                      </div>
                    ))}

                    {series.map((d, idx) => {
                      const isActive =
                        hoveredIdx === idx ||
                        (hoveredIdx === null && idx === series.length - 1);
                      const barHeight = Math.max(d.percentage > 0 ? 4 : 2, d.percentage);
                      return (
                        <button
                          key={d.dateKey}
                          type="button"
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onFocus={() => setHoveredIdx(idx)}
                          aria-label={`${d.label}: ${d.completed} dari ${d.total} (${d.percentage}%)`}
                          className="relative z-10 flex-1 h-full flex items-end justify-center group cursor-pointer focus:outline-none"
                        >
                          <div
                            className={`w-full max-w-[34px] rounded-t-[4px] transition-all duration-200 ${
                              d.percentage === 0
                                ? 'bg-[#1D232C]'
                                : isActive
                                  ? 'bg-emerald-400'
                                  : 'bg-emerald-500/65 group-hover:bg-emerald-400/90'
                            }`}
                            style={{ height: `${barHeight}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* X-axis labels */}
                  <div className="flex gap-1.5 sm:gap-2 pl-11 pr-1 mt-2.5">
                    {series.map((d, idx) => {
                      const showLabel =
                        range === 7 ||
                        (range === 14 && (idx % 2 === 0 || idx === series.length - 1)) ||
                        (range === 30 && (idx % 5 === 0 || idx === series.length - 1));
                      return (
                        <div
                          key={d.dateKey}
                          className="flex-1 text-center font-mono text-[10px] text-[#7E8796] tabular-nums"
                        >
                          {showLabel ? d.shortLabel : ''}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full" onMouseLeave={() => setHoveredIdx(null)}>
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label={`Grafik area pencapaian ${range} hari terakhir`}
                >
                  <defs>
                    <linearGradient id="emeraldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[0, 50, 100].map((val) => {
                    const y = padT + chartH - (val / 100) * chartH;
                    return (
                      <g key={val}>
                        <line
                          x1={padL}
                          x2={svgW - padR}
                          y1={y}
                          y2={y}
                          stroke="#20252E"
                          strokeDasharray={val === 0 ? undefined : '4 4'}
                        />
                        <text
                          x={padL - 8}
                          y={y + 3.5}
                          textAnchor="end"
                          fill="#727C8A"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {val}%
                        </text>
                      </g>
                    );
                  })}

                  <path d={areaPath} fill="url(#emeraldAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />

                  {linePoints.map((pt, idx) => {
                    const isActive =
                      hoveredIdx === idx ||
                      (hoveredIdx === null && idx === linePoints.length - 1);
                    const showLabel =
                      range === 7 ||
                      (range === 14 && idx % 2 === 0) ||
                      (range === 30 && (idx % 5 === 0 || idx === linePoints.length - 1));
                    return (
                      <g key={pt.item.dateKey}>
                        {showLabel && (
                          <text
                            x={pt.x}
                            y={svgH - 8}
                            textAnchor="middle"
                            fill="#7E8796"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {pt.item.shortLabel}
                          </text>
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive ? 4.5 : 2.5}
                          fill={isActive ? '#34D399' : '#0B0D10'}
                          stroke="#34D399"
                          strokeWidth="1.75"
                        />
                        <rect
                          x={pt.x - Math.max(8, chartW / series.length / 2)}
                          y={padT}
                          width={Math.max(16, chartW / series.length)}
                          height={chartH + padB}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIdx(idx)}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </section>

          {/* Two-column lower section: Consistency Heatmap + Activity Breakdown */}
          <div className="grid grid-cols-1 xl:grid-cols-[1.05fr_1fr] gap-6 items-start">
            {/* 12-week heatmap */}
            <section className="rounded-xl bg-[#12151A] border border-[#20252E] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#F1F3F5]">
                  Peta Konsistensi 12 Minggu
                </h2>
                <div className="flex items-center gap-1.5 text-[11px] text-[#7E8796]">
                  <span>Kurang</span>
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-[#171B22]" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-950/90" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-800/80" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-600/85" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400" />
                  <span>Tuntas</span>
                </div>
              </div>

              <div className="overflow-x-auto pb-1">
                <div
                  className="grid grid-cols-12 gap-1.5 min-w-[280px]"
                  onMouseLeave={() => setHoveredHeatKey(null)}
                >
                  {heatmapColumns.map((col, colIdx) => (
                    <div key={colIdx} className="flex flex-col gap-1.5">
                      {col.map((dk) => {
                        const ds = computeDailyCompletion(state, dk);
                        return (
                          <button
                            key={dk}
                            type="button"
                            onMouseEnter={() => setHoveredHeatKey(dk)}
                            onFocus={() => setHoveredHeatKey(dk)}
                            aria-label={`${formatFullDate(dk)}: ${ds.percentage}% selesai`}
                            className={`w-full aspect-square rounded-[4px] transition-transform hover:scale-110 focus:outline-none focus-visible:ring-1 focus-visible:ring-white cursor-pointer ${getHeatClass(
                              ds.percentage,
                              ds.total
                            )}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs text-[#8B95A5] min-h-[18px] tabular-nums">
                {activeHeatStats ? (
                  <>
                    <span className="text-[#D6DCE5] font-medium">
                      {formatFullDate(activeHeatStats.dateKey)}
                    </span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>
                      {activeHeatStats.completed}/{activeHeatStats.total} kegiatan (
                      {activeHeatStats.percentage}%)
                    </span>
                  </>
                ) : (
                  'Arahkan kursor ke kotak tanggal untuk melihat rincian harian.'
                )}
              </p>
            </section>

            {/* Per-activity consistency ranking */}
            <section className="rounded-xl bg-[#12151A] border border-[#20252E] p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#F1F3F5]">
                  Konsistensi per Kegiatan (30 Hari)
                </h2>
                <span className="text-xs text-[#7E8796]">Diurutkan tertinggi</span>
              </div>

              <ul className="space-y-4">
                {activityRows.map(({ activity, stats }) => (
                  <li key={activity.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-medium text-[#E5E9F0] truncate">
                        {activity.title}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#F1F3F5] shrink-0">
                        {stats.rateLast30}%
                      </span>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-[#1A1F27] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                        style={{ width: `${stats.rateLast30}%` }}
                      />
                    </div>

                    <p className="text-[11px] text-[#7E8796] tabular-nums">
                      <span>{stats.completedLast30}/30 hari selesai</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Beruntun {stats.currentStreak} hr</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Terbaik {stats.bestStreak} hr</span>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
