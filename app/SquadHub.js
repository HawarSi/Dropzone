
"use client";

import { useState } from "react";

const PLAYER_COLORS = [
  "#a3e635",
  "#22d3ee",
  "#a78bfa",
  "#fb923c",
];

const CHART_METRICS = [
  { key: "totalKills", label: "Kills", short: "K" },
  { key: "totalDamage", label: "Damage", short: "D" },
  { key: "wins", label: "Wins", short: "W" },
  { key: "totalHeadshots", label: "Headshots", short: "HS" },
  { key: "totalAssists", label: "Assists", short: "A" },
];

function getValue(player, key) {
  return Number(player?.[key] || 0);
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-white/5 bg-[#080d12] p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-2 text-xl font-black text-white">
        {formatNumber(value)}
      </p>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
        {eyebrow}
      </p>
      <h3 className="mt-2 text-xl font-black text-white">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-gray-400">{description}</p>
      )}
    </div>
  );
}

function ComparisonChart({ players, metric }) {
  const values = players.map((player) => getValue(player, metric.key));
  const max = Math.max(...values, 1);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111820] p-5">
      <div className="mb-5 flex items-center justify-between">
        <h4 className="font-bold text-white">{metric.label}</h4>
        <span className="text-xs text-gray-500">Squad comparison</span>
      </div>

      <div className="space-y-5">
        {players.map((player, index) => {
          const value = getValue(player, metric.key);
          const percentage = (value / max) * 100;

          return (
            <div key={`${player.name}-${player.platform}`}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: PLAYER_COLORS[index] }}
                  />
                  <span className="truncate text-sm font-semibold text-gray-200">
                    {player.name}
                  </span>
                </div>
                <span className="text-sm font-bold text-white">
                  {formatNumber(value)}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: PLAYER_COLORS[index],
                    boxShadow: `0 0 12px ${PLAYER_COLORS[index]}55`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TeamRadar({ players }) {
  const metrics = CHART_METRICS;
  const centerX = 160;
  const centerY = 145;
  const radius = 105;
  const angleFor = (index) =>
    -Math.PI / 2 + (index * 2 * Math.PI) / metrics.length;

  const maxValues = metrics.map((metric) =>
    Math.max(...players.map((player) => getValue(player, metric.key)), 1)
  );

  function point(index, scale) {
    const angle = angleFor(index);
    return {
      x: centerX + Math.cos(angle) * radius * scale,
      y: centerY + Math.sin(angle) * radius * scale,
    };
  }

  function polygonPoints(player) {
    return metrics
      .map((metric, index) => {
        const value = getValue(player, metric.key);
        const scale = value / maxValues[index];
        const position = point(index, scale);
        return `${position.x},${position.y}`;
      })
      .join(" ");
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111820] p-5">
      <SectionHeading
        eyebrow="Team visualization"
        title="Team Radar"
        description="Compare each player's strongest statistical categories."
      />

      <div className="flex flex-col items-center">
        <svg
          viewBox="0 0 320 290"
          className="w-full max-w-[360px]"
          role="img"
          aria-label="Radar chart comparing squad player statistics"
        >
          {[0.25, 0.5, 0.75, 1].map((scale) => (
            <polygon
              key={scale}
              points={metrics
                .map((_, index) => {
                  const p = point(index, scale);
                  return `${p.x},${p.y}`;
                })
                .join(" ")}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
          ))}

          {metrics.map((metric, index) => {
            const p = point(index, 1);
            const label = point(index, 1.23);

            return (
              <g key={metric.key}>
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={p.x}
                  y2={p.y}
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="1"
                />
                <text
                  x={label.x}
                  y={label.y}
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {metric.label}
                </text>
              </g>
            );
          })}

          {players.map((player, index) => (
            <g key={`${player.name}-${player.platform}`}>
              <polygon
                points={polygonPoints(player)}
                fill={PLAYER_COLORS[index]}
                fillOpacity="0.12"
                stroke={PLAYER_COLORS[index]}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {metrics.map((metric, metricIndex) => {
                const scale =
                  getValue(player, metric.key) / maxValues[metricIndex];
                const p = point(metricIndex, scale);

                return (
                  <circle
                    key={metric.key}
                    cx={p.x}
                    cy={p.y}
                    r="3.5"
                    fill={PLAYER_COLORS[index]}
                  />
                );
              })}
            </g>
          ))}
        </svg>

        <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-3">
          {players.map((player, index) => (
            <div
              key={`${player.name}-${player.platform}`}
              className="flex items-center gap-2"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: PLAYER_COLORS[index] }}
              />
              <span className="text-xs text-gray-300">{player.name}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-gray-500">
        Values are normalized per category. The chart compares players within
        your current squad, not against global PUBG averages.
      </p>
    </div>
  );
}

export default function SquadHub() {
  const [players, setPlayers] = useState([]);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("psn");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function addPlayer(e) {
    e.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) return;

    if (players.length >= 4) {
      setError("Your squad can have a maximum of 4 players.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/pubg/player?name=${encodeURIComponent(trimmedName)}&platform=${platform}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Player could not be found.");
      }

      const returnedName = data.name || trimmedName;

      if (
        players.some(
          (player) =>
            player.name?.toLowerCase() === returnedName.toLowerCase() &&
            player.platform === platform
        )
      ) {
        throw new Error("This player is already in your squad.");
      }

      setPlayers((current) => {
        const alreadyExists = current.some(
          (player) =>
            player.name?.toLowerCase() === returnedName.toLowerCase() &&
            player.platform === platform
        );

        if (alreadyExists || current.length >= 4) return current;

        return [
          ...current,
          { ...data, name: returnedName, platform },
        ];
      });

      setName("");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function removePlayer(index) {
    setPlayers((current) => current.filter((_, i) => i !== index));
  }

  const totals = players.reduce(
    (result, player) => ({
      kills: result.kills + getValue(player, "totalKills"),
      damage: result.damage + getValue(player, "totalDamage"),
      wins: result.wins + getValue(player, "wins"),
      headshots: result.headshots + getValue(player, "totalHeadshots"),
      assists: result.assists + getValue(player, "totalAssists"),
    }),
    { kills: 0, damage: 0, wins: 0, headshots: 0, assists: 0 }
  );

  function getRole(player) {
    const kills = getValue(player, "totalKills");
    const assists = getValue(player, "totalAssists");
    const headshots = getValue(player, "totalHeadshots");

    if (players.length === 1) return "Awaiting teammates";
    if (kills > 0 && headshots > kills * 0.35) return "Sharpshooter";
    if (assists > kills) return "Support";
    return "Fragger";
  }

  const bestPlayer = [...players].sort(
    (a, b) => getValue(b, "totalKills") - getValue(a, "totalKills")
  )[0];

  const averageDamage = players.length
    ? Math.round(totals.damage / players.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* TEAM MANAGEMENT */}
      <section className="rounded-2xl border border-white/10 bg-[#111820] p-6">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
            Team Management
          </p>
          <h2 className="mt-2 text-2xl font-black text-white">
            Build Your Squad
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Add up to four PUBG players and compare their recent performance.
          </p>
        </div>

        <form onSubmit={addPlayer} className="flex flex-col gap-3 md:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter PUBG player name"
            aria-label="PUBG player name"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080d12] px-4 py-3 text-white outline-none focus:border-lime-400"
          />

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            aria-label="Gaming platform"
            className="rounded-xl border border-white/10 bg-[#080d12] px-4 py-3 text-white"
          >
            <option value="psn">PlayStation</option>
            <option value="xbox">Xbox</option>
          </select>

          <button
            type="submit"
            disabled={loading || players.length >= 4}
            className="rounded-xl bg-lime-400 px-6 py-3 font-bold text-black transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Add Player"}
          </button>
        </form>

        {error && (
          <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <p className="mt-3 text-xs text-gray-500">
          {players.length} / 4 squad members added. Players are analyzed using
          available recent match statistics.
        </p>
      </section>

      {/* SQUAD MEMBERS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Squad Members</h3>
          <span className="text-xs text-gray-500">Maximum 4 players</span>
        </div>

        {players.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#111820] p-10 text-center">
            <div className="text-4xl">⌘</div>
            <h3 className="mt-3 font-bold text-white">Your squad is empty</h3>
            <p className="mt-2 text-sm text-gray-500">
              Add your first player to start building your team.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {players.map((player, index) => (
              <div
                key={`${player.name}-${player.platform}`}
                className="rounded-2xl border border-white/10 bg-[#111820] p-5 transition hover:border-lime-400/30"
              >
                <div className="flex items-start justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className="mt-1 h-10 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: PLAYER_COLORS[index] }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-widest text-lime-400">
                        {player.platform === "psn" ? "PlayStation" : "Xbox"}
                      </p>
                      <h4 className="mt-1 truncate text-xl font-black text-white">
                        {player.name}
                      </h4>
                      <p className="mt-1 text-xs text-gray-500">
                        {getRole(player)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => removePlayer(index)}
                    className="rounded-lg border border-white/10 px-3 py-1 text-xs text-gray-400 transition hover:border-red-400 hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Stat label="Kills" value={player.totalKills} />
                  <Stat label="Damage" value={player.totalDamage} />
                  <Stat label="Wins" value={player.wins} />
                  <Stat label="Headshots" value={player.totalHeadshots} />
                  <Stat label="Assists" value={player.totalAssists} />
                  <Stat
                    label="Matches"
                    value={player.analyzedMatches || player.matchCount}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {players.length > 0 && (
        <>
          {/* TEAM OVERVIEW */}
          <section className="rounded-2xl border border-white/10 bg-[#111820] p-6">
            <SectionHeading
              eyebrow="Team Analytics"
              title="Squad Statistics"
              description="Combined performance across the analyzed recent matches."
            />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label="Team Kills" value={totals.kills} />
              <Stat label="Team Damage" value={totals.damage} />
              <Stat label="Team Wins" value={totals.wins} />
              <Stat label="Team Headshots" value={totals.headshots} />
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Stat label="Team Assists" value={totals.assists} />
              <Stat label="Average Damage / Player" value={averageDamage} />
            </div>
          </section>

          {/* PLAYER COMPARISON CHARTS */}
          <section>
            <SectionHeading
              eyebrow="Performance Breakdown"
              title="Player Comparison"
              description="Compare every squad member across five performance categories."
            />

            <div className="grid gap-4 lg:grid-cols-2">
              {CHART_METRICS.map((metric) => (
                <ComparisonChart
                  key={metric.key}
                  players={players}
                  metric={metric}
                />
              ))}
            </div>
          </section>

          {/* RADAR CHART */}
          <TeamRadar players={players} />

          {/* TOP PERFORMER */}
          {bestPlayer && (
            <section className="overflow-hidden rounded-2xl border border-lime-400/30 bg-gradient-to-br from-lime-400/10 to-[#111820] p-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
                Top Performer
              </p>
              <h3 className="mt-2 text-2xl font-black text-white">
                {bestPlayer.name}
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Highest total kills among your current squad members.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-4">
                <div>
                  <p className="text-2xl font-black text-lime-400">
                    {formatNumber(bestPlayer.totalKills)}
                  </p>
                  <p className="text-xs text-gray-400">Kills</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">
                    {formatNumber(bestPlayer.totalDamage)}
                  </p>
                  <p className="text-xs text-gray-400">Damage</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">
                    {formatNumber(bestPlayer.wins)}
                  </p>
                  <p className="text-xs text-gray-400">Wins</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">
                    {formatNumber(bestPlayer.totalHeadshots)}
                  </p>
                  <p className="text-xs text-gray-400">Headshots</p>
                </div>
              </div>
            </section>
          )}

          {/* TEAM REPORT */}
          <section className="rounded-2xl border border-white/10 bg-[#111820] p-6">
            <SectionHeading
              eyebrow="Squad Report"
              title="Team Performance Summary"
            />

            <p className="text-sm leading-7 text-gray-300">
              Your squad currently has {players.length} member
              {players.length === 1 ? "" : "s"} with a combined total of{" "}
              <strong className="text-lime-400">
                {formatNumber(totals.kills)} kills
              </strong>
              , <strong className="text-lime-400">
                {formatNumber(totals.damage)} damage
              </strong>{" "}
              and <strong className="text-lime-400">
                {formatNumber(totals.wins)} wins
              </strong>{" "}
              across the analyzed recent matches.
            </p>

            <p className="mt-3 text-xs text-gray-500">
              Player roles are estimated from available kills, assists and
              headshots. Statistics are based on analyzed recent matches, not
              lifetime totals. Radar values are relative to the players in
              this squad.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
