
"use client";

import { useEffect, useState } from "react";

const MODES = [
  ["solo", "Solo"],
  ["solo-fpp", "Solo FPP"],
  ["duo", "Duo"],
  ["duo-fpp", "Duo FPP"],
  ["squad", "Squad"],
  ["squad-fpp", "Squad FPP"],
];

const METRICS = [
  ["roundsPlayed", "Matches"],
  ["wins", "Wins"],
  ["top10s", "Top 10"],
  ["kills", "Kills"],
  ["assists", "Assists"],
  ["headshotKills", "Headshots"],
  ["damageDealt", "Damage"],
  ["longestKill", "Longest Kill"],
  ["mostSurvivalTime", "Best Survival"],
  ["avgSurvivalTime", "Average Survival"],
];

const COMPARE_METRICS = [
  ["roundsPlayed", "Matches"],
  ["kills", "Kills"],
  ["wins", "Wins"],
  ["top10s", "Top 10"],
  ["damageDealt", "Damage"],
  ["headshotKills", "Headshots"],
  ["assists", "Assists"],
];

const CHART_METRICS = [
  { key: "kills", label: "Kills", color: "#a3e635" },
  { key: "wins", label: "Wins", color: "#22d3ee" },
  { key: "damageDealt", label: "Damage", color: "#a78bfa" },
  { key: "headshotKills", label: "Headshots", color: "#fb923c" },
  { key: "top10s", label: "Top 10", color: "#f472b6" },
];

function number(value) {
  return Number(value) || 0;
}

function aggregate(stats = {}) {
  const result = {
    roundsPlayed: 0,
    wins: 0,
    top10s: 0,
    kills: 0,
    assists: 0,
    headshotKills: 0,
    damageDealt: 0,
    longestKill: 0,
    mostSurvivalTime: 0,
    avgSurvivalTime: 0,
  };

  let weightedSurvival = 0;

  for (const [mode] of MODES) {
    const values = stats[mode];
    if (!values) continue;

    for (const key of [
      "roundsPlayed",
      "wins",
      "top10s",
      "kills",
      "assists",
      "headshotKills",
      "damageDealt",
    ]) {
      result[key] += number(values[key]);
    }

    result.longestKill = Math.max(
      result.longestKill,
      number(values.longestKill)
    );

    result.mostSurvivalTime = Math.max(
      result.mostSurvivalTime,
      number(values.mostSurvivalTime)
    );

    weightedSurvival +=
      number(values.avgSurvivalTime) * number(values.roundsPlayed);
  }

  result.avgSurvivalTime = result.roundsPlayed
    ? weightedSurvival / result.roundsPlayed
    : 0;

  return result;
}

function formatValue(value, key) {
  if (key === "avgSurvivalTime" || key === "mostSurvivalTime") {
    const seconds = number(value);
    return `${Math.floor(seconds / 60)}m ${Math.floor(seconds % 60)}s`;
  }

  if (key === "longestKill") {
    return `${Math.round(number(value))}m`;
  }

  return Math.round(number(value)).toLocaleString();
}

function Panel({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-[#111820] p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

function Heading({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-bold uppercase tracking-[0.23em] text-lime-400">
        {eyebrow}
      </p>
      <h3 className="mt-2 text-xl font-black text-white">{title}</h3>
      {description && (
        <p className="mt-2 text-sm leading-6 text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}

function StatBox({ label, value, accent = false }) {
  return (
    <div className="rounded-xl border border-white/5 bg-[#080d12] p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
        {label}
      </p>
      <p
        className={`mt-2 text-2xl font-black ${
          accent ? "text-lime-400" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function ProgressRing({ value, target, label, color = "#a3e635" }) {
  const percentage = Math.min(
    100,
    Math.max(0, (number(value) / target) * 100)
  );

  const circumference = 2 * Math.PI * 39;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center rounded-xl border border-white/5 bg-[#080d12] p-4">
      <div className="relative h-28 w-28">
        <svg viewBox="0 0 100 100" className="-rotate-90">
          <circle
            cx="50"
            cy="50"
            r="39"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="39"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black text-white">
            {Math.round(percentage)}%
          </span>
          <span className="text-[10px] text-gray-500">COMPLETE</span>
        </div>
      </div>

      <p className="mt-3 text-center text-sm font-bold text-white">{label}</p>
      <p className="mt-1 text-xs text-gray-500">
        {formatValue(value, "kills")} / {formatValue(target, "kills")}
      </p>
    </div>
  );
}

function Achievement({ icon, title, description, unlocked }) {
  return (
    <div
      className="rounded-xl bg-[#080d12] p-4 transition"
      style={{
        border: unlocked
          ? "1px solid rgba(163,230,53,0.4)"
          : "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div className="flex items-start justify-between">
        <span className="text-3xl">{icon}</span>
        <span
          className={`rounded-full px-2 py-1 text-[9px] font-black tracking-wider ${
            unlocked
              ? "bg-lime-400/10 text-lime-400"
              : "bg-white/5 text-gray-500"
          }`}
        >
          {unlocked ? "UNLOCKED" : "LOCKED"}
        </span>
      </div>

      <h4 className="mt-4 font-bold text-white">{title}</h4>
      <p className="mt-2 text-xs leading-5 text-gray-500">{description}</p>
    </div>
  );
}

function BarChart({ current, previous, currentLabel, previousLabel }) {
  const metrics = CHART_METRICS;

  return (
    <Panel>
      <Heading
        eyebrow="Season analytics"
        title="Performance Comparison"
        description="Compare your performance in each category across two seasons."
      />

      <div className="mb-6 flex flex-wrap gap-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
          <span className="text-xs text-gray-400">{currentLabel}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          <span className="text-xs text-gray-400">{previousLabel}</span>
        </div>
      </div>

      <div className="space-y-7">
        {metrics.map((metric) => {
          const a = number(current[metric.key]);
          const b = number(previous[metric.key]);
          const max = Math.max(a, b, 1);

          return (
            <div key={metric.key}>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  {metric.label}
                </span>
                <span className="text-xs text-gray-500">
                  {formatValue(a, metric.key)} vs{" "}
                  {formatValue(b, metric.key)}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-lime-400 transition-all duration-700"
                      style={{
                        width: `${(a / max) * 100}%`,
                        boxShadow: "0 0 12px rgba(163,230,53,0.25)",
                      }}
                    />
                  </div>
                  <span className="w-12 text-right text-xs text-gray-400">
                    {Math.round((a / max) * 100)}%
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-slate-500 transition-all duration-700"
                      style={{ width: `${(b / max) * 100}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-xs text-gray-400">
                    {Math.round((b / max) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function SeasonOverviewChart({ stats }) {
  const items = [
    { label: "Kills", value: stats.kills, color: "#a3e635" },
    { label: "Wins", value: stats.wins, color: "#22d3ee" },
    { label: "Damage", value: stats.damageDealt, color: "#a78bfa" },
    { label: "Headshots", value: stats.headshotKills, color: "#fb923c" },
    { label: "Top 10", value: stats.top10s, color: "#f472b6" },
  ];

  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <Panel>
      <Heading
        eyebrow="Season breakdown"
        title="Performance Overview"
        description="Your selected season's performance across key statistics."
      />

      <div className="space-y-5">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex justify-between">
              <span className="text-sm font-semibold text-gray-300">
                {item.label}
              </span>
              <span className="text-sm font-black text-white">
                {formatValue(item.value, item.label === "Damage" ? "damageDealt" : "kills")}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(item.value / max) * 100}%`,
                  backgroundColor: item.color,
                  boxShadow: `0 0 12px ${item.color}44`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function ModeCard({ mode, label, stats }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#080d12] p-5">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="font-black text-white">{label}</h4>
        <span className="rounded-lg bg-lime-400/10 px-2 py-1 text-[10px] font-bold uppercase text-lime-400">
          {mode}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {METRICS.map(([key, title]) => (
          <div
            key={key}
            className="rounded-lg border border-white/5 bg-[#111820] p-3"
          >
            <p className="text-[10px] uppercase tracking-wider text-gray-500">
              {title}
            </p>
            <p className="mt-1 text-sm font-black text-white">
              {formatValue(stats[key], key)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SeasonCenter({ name, platform = "xbox" }) {
  const [seasons, setSeasons] = useState([]);
  const [seasonId, setSeasonId] = useState("");
  const [compareSeasonId, setCompareSeasonId] = useState("");
  const [primaryStats, setPrimaryStats] = useState(null);
  const [compareStats, setCompareStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchSeason(id) {
    const response = await fetch(
      `/api/pubg/seasons?name=${encodeURIComponent(name)}&platform=${encodeURIComponent(platform)}&seasonId=${encodeURIComponent(id)}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not load season statistics.");
    }

    return result;
  }

  useEffect(() => {
    if (!name) {
      setSeasons([]);
      setPrimaryStats(null);
      setCompareStats(null);
      return;
    }

    let cancelled = false;

    async function initialize() {
      setLoading(true);
      setError("");
      setPrimaryStats(null);
      setCompareStats(null);
      setSeasonId("");
      setCompareSeasonId("");

      try {
        const response = await fetch(
          `/api/pubg/seasons?name=${encodeURIComponent(name)}&platform=${encodeURIComponent(platform)}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load seasons.");
        }

        if (cancelled) return;

        const availableSeasons = result.seasons || [];
        setSeasons(availableSeasons);

        const current =
          result.selectedSeasonId ||
          result.currentSeasonId ||
          availableSeasons[0]?.id ||
          "";

        setSeasonId(current);
        setPrimaryStats(result.gameModeStats || {});

        const currentIndex = availableSeasons.findIndex(
          (season) => season.id === current
        );

        const previous =
          currentIndex >= 0
            ? availableSeasons[currentIndex + 1]?.id || ""
            : availableSeasons[1]?.id || "";

        setCompareSeasonId(previous);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    initialize();

    return () => {
      cancelled = true;
    };
  }, [name, platform]);

  useEffect(() => {
    if (!name || !seasonId) return;

    let cancelled = false;

    async function loadPrimary() {
      setLoading(true);
      setError("");

      try {
        const result = await fetchSeason(seasonId);
        if (!cancelled) {
          setPrimaryStats(result.gameModeStats || {});
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPrimary();

    return () => {
      cancelled = true;
    };
  }, [name, platform, seasonId]);

  useEffect(() => {
    if (!name || !compareSeasonId || compareSeasonId === seasonId) {
      setCompareStats(null);
      return;
    }

    let cancelled = false;

    async function loadComparison() {
      setCompareLoading(true);

      try {
        const result = await fetchSeason(compareSeasonId);
        if (!cancelled) {
          setCompareStats(result.gameModeStats || {});
        }
      } catch {
        if (!cancelled) setCompareStats(null);
      } finally {
        if (!cancelled) setCompareLoading(false);
      }
    }

    loadComparison();

    return () => {
      cancelled = true;
    };
  }, [name, platform, compareSeasonId, seasonId]);

  if (!name) {
    return (
      <Panel>
        <Heading
          eyebrow="PUBG PLAYER INTELLIGENCE"
          title="Season Center"
          description="Search for a PUBG player first to view season statistics."
        />
      </Panel>
    );
  }

  const current = aggregate(primaryStats || {});
  const previous = aggregate(compareStats || {});

  const achievements = [
    {
      icon: "⚔️",
      title: "Combat Specialist",
      description: "Reach 100 kills in a season.",
      value: current.kills,
      target: 100,
      unlocked: current.kills >= 100,
    },
    {
      icon: "🏆",
      title: "Season Champion",
      description: "Win at least 10 matches.",
      value: current.wins,
      target: 10,
      unlocked: current.wins >= 10,
    },
    {
      icon: "🎯",
      title: "Sharpshooter",
      description: "Get 50 headshot kills.",
      value: current.headshotKills,
      target: 50,
      unlocked: current.headshotKills >= 50,
    },
    {
      icon: "💥",
      title: "Damage Dealer",
      description: "Deal 10,000 damage.",
      value: current.damageDealt,
      target: 10000,
      unlocked: current.damageDealt >= 10000,
    },
    {
      icon: "🛡️",
      title: "Top Ten Regular",
      description: "Reach the top 10 in 25 matches.",
      value: current.top10s,
      target: 25,
      unlocked: current.top10s >= 25,
    },
    {
      icon: "🎖️",
      title: "Season Veteran",
      description: "Play 100 matches.",
      value: current.roundsPlayed,
      target: 100,
      unlocked: current.roundsPlayed >= 100,
    },
  ];

  const unlockedCount = achievements.filter(
    (item) => item.unlocked
  ).length;

  const modesAvailable = MODES.filter(
    ([mode]) => primaryStats?.[mode]
  );

  return (
    <section className="space-y-6">
      {/* HEADER AND SEASON SELECTORS */}
      <Panel>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
              PUBG Player Intelligence
            </p>
            <h2 className="mt-2 text-3xl font-black text-white">
              Season Center<span className="text-lime-400">.</span>
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Analyze performance, compare seasons and track achievements.
            </p>
          </div>

          <div className="rounded-xl border border-lime-400/20 bg-lime-400/5 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-lime-400">
              Platform
            </p>
            <p className="mt-1 font-bold text-white">
              {platform === "psn" ? "PlayStation" : "Xbox"}
            </p>
          </div>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="primary-season"
              className="mb-2 block text-xs font-bold tracking-wider text-gray-400"
            >
              SELECT SEASON
            </label>
            <select
              id="primary-season"
              className="w-full rounded-xl border border-white/10 bg-[#080d12] px-4 py-3 text-white outline-none focus:border-lime-400"
              value={seasonId}
              onChange={(event) => setSeasonId(event.target.value)}
            >
              {seasons.map((season) => (
                <option key={season.id} value={season.id}>
                  {season.id}
                  {season.attributes?.isCurrentSeason
                    ? " — Current Season"
                    : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="compare-season"
              className="mb-2 block text-xs font-bold tracking-wider text-gray-400"
            >
              COMPARE WITH
            </label>
            <select
              id="compare-season"
              className="w-full rounded-xl border border-white/10 bg-[#080d12] px-4 py-3 text-white outline-none focus:border-lime-400"
              value={compareSeasonId}
              onChange={(event) =>
                setCompareSeasonId(event.target.value)
              }
            >
              <option value="">No comparison</option>
              {seasons
                .filter((season) => season.id !== seasonId)
                .map((season) => (
                  <option key={season.id} value={season.id}>
                    {season.id}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {loading && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-lime-400/20 bg-lime-400/5 p-4">
            <span className="h-2 w-2 animate-pulse rounded-full bg-lime-400" />
            <p className="text-sm text-gray-300">
              Loading season statistics...
            </p>
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}
      </Panel>

      {primaryStats && (
        <>
          {/* MAIN STATISTICS */}
          <div>
            <Heading
              eyebrow="Current selection"
              title="Season Performance"
              description={`Your aggregated performance for ${seasonId}.`}
            />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <StatBox label="Matches" value={formatValue(current.roundsPlayed, "roundsPlayed")} accent />
              <StatBox label="Total Kills" value={formatValue(current.kills, "kills")} />
              <StatBox label="Total Wins" value={formatValue(current.wins, "wins")} />
              <StatBox label="Total Damage" value={formatValue(current.damageDealt, "damageDealt")} />
              <StatBox label="Headshots" value={formatValue(current.headshotKills, "headshotKills")} />
              <StatBox label="Top 10" value={formatValue(current.top10s, "top10s")} />
            </div>
          </div>

          {/* OVERVIEW CHART */}
          <SeasonOverviewChart stats={current} />

          {/* ADDITIONAL PERFORMANCE CARDS */}
          <div className="grid gap-4 md:grid-cols-3">
            <StatBox
              label="Assists"
              value={formatValue(current.assists, "assists")}
            />
            <StatBox
              label="Longest Kill"
              value={formatValue(current.longestKill, "longestKill")}
            />
            <StatBox
              label="Average Survival"
              value={formatValue(current.avgSurvivalTime, "avgSurvivalTime")}
            />
          </div>

          {/* SEASON COMPARISON */}
          <Panel>
            <Heading
              eyebrow="Season comparison"
              title="Performance vs Previous Season"
              description="See how your statistics have changed between seasons."
            />

            {!compareSeasonId && (
              <p className="rounded-xl border border-dashed border-white/10 p-5 text-sm text-gray-400">
                Select another season above to compare your performance.
              </p>
            )}

            {compareLoading && (
              <p className="text-sm text-gray-400">
                Loading comparison statistics...
              </p>
            )}

            {compareSeasonId && compareStats && (
              <>
                <div className="mb-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-lime-400/20 bg-lime-400/5 p-4">
                    <p className="text-xs text-gray-400">Selected season</p>
                    <p className="mt-1 text-lg font-black text-lime-400">
                      {seasonId}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#080d12] p-4">
                    <p className="text-xs text-gray-400">Comparison season</p>
                    <p className="mt-1 text-lg font-black text-white">
                      {compareSeasonId}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-gray-500">
                        <th className="p-3">STAT</th>
                        <th className="p-3">{seasonId}</th>
                        <th className="p-3">{compareSeasonId}</th>
                        <th className="p-3">CHANGE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPARE_METRICS.map(([key, label]) => {
                        const difference =
                          number(current[key]) - number(previous[key]);

                        return (
                          <tr
                            key={key}
                            className="border-b border-white/5 text-sm"
                          >
                            <td className="p-3 font-semibold text-gray-300">
                              {label}
                            </td>
                            <td className="p-3 font-bold text-white">
                              {formatValue(current[key], key)}
                            </td>
                            <td className="p-3 text-gray-400">
                              {formatValue(previous[key], key)}
                            </td>
                            <td
                              className={`p-3 font-bold ${
                                difference > 0
                                  ? "text-lime-400"
                                  : difference < 0
                                    ? "text-red-400"
                                    : "text-gray-500"
                              }`}
                            >
                              {difference > 0 ? "+" : ""}
                              {formatValue(difference, key)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-8">
                  <BarChart
                    current={current}
                    previous={previous}
                    currentLabel={seasonId}
                    previousLabel={compareSeasonId}
                  />
                </div>
              </>
            )}
          </Panel>

          {/* ACHIEVEMENT PROGRESS */}
          <Panel>
            <Heading
              eyebrow="Player progression"
              title="Achievement Progress"
              description="Track how close you are to reaching each season milestone."
            />

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {achievements.map((achievement, index) => {
                const colors = [
                  "#a3e635",
                  "#22d3ee",
                  "#a78bfa",
                  "#fb923c",
                  "#f472b6",
                  "#38bdf8",
                ];

                return (
                  <ProgressRing
                    key={achievement.title}
                    value={achievement.value}
                    target={achievement.target}
                    label={achievement.title}
                    color={colors[index]}
                  />
                );
              })}
            </div>
          </Panel>

          {/* ACHIEVEMENTS */}
          <Panel>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.23em] text-lime-400">
                  Player rewards
                </p>
                <h3 className="mt-2 text-xl font-black text-white">
                  Season Achievements
                </h3>
                <p className="mt-2 text-sm text-gray-400">
                  Complete milestones to become a season legend.
                </p>
              </div>

              <div className="rounded-xl border border-lime-400/20 bg-lime-400/5 px-4 py-3">
                <p className="text-2xl font-black text-lime-400">
                  {unlockedCount}/{achievements.length}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Unlocked
                </p>
              </div>
            </div>

            <div className="mb-6 h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-lime-400 transition-all duration-700"
                style={{
                  width: `${(unlockedCount / achievements.length) * 100}%`,
                }}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((achievement) => (
                <Achievement
                  key={achievement.title}
                  {...achievement}
                />
              ))}
            </div>
          </Panel>

          {/* GAME MODE BREAKDOWN */}
          <div>
            <Heading
              eyebrow="Detailed analytics"
              title="Game Mode Breakdown"
              description="Explore your statistics across every supported standard game mode."
            />

            {modesAvailable.length === 0 ? (
              <Panel>
                <p className="text-sm text-gray-400">
                  No game mode statistics are available for this season.
                </p>
              </Panel>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {modesAvailable.map(([mode, label]) => (
                  <ModeCard
                    key={mode}
                    mode={mode}
                    label={label}
                    stats={primaryStats[mode]}
                  />
                ))}
              </div>
            )}
          </div>

          <p className="rounded-xl border border-white/5 bg-[#080d12] p-4 text-xs leading-6 text-gray-500">
            Statistics are supplied by the PUBG API. Standard PUBG seasons
            only; Ranked season statistics are not included. Historical data
            availability depends on PUBG API support. Achievement progress is
            calculated from the selected season's aggregated statistics.
          </p>
        </>
      )}
    </section>
  );
}
