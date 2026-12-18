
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

  if (key === "damageDealt") {
    return Math.round(number(value)).toLocaleString();
  }

  return Math.round(number(value)).toLocaleString();
}

function StatBox({ label, value }) {
  return (
    <div className="dz-stat-card">
      <div className="dz-stat-top">
        <span>{label}</span>
      </div>
      <div className="dz-stat-value">{value}</div>
    </div>
  );
}

function Achievement({ icon, title, description, unlocked }) {
  return (
    <div
      className="dz-stat-card"
      style={{
        opacity: unlocked ? 1 : 0.45,
        border: unlocked
          ? "1px solid rgba(80,255,150,0.45)"
          : "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
      <strong>{title}</strong>
      <p style={{ opacity: 0.7, fontSize: 13 }}>{description}</p>
      <span className={unlocked ? "dz-green" : ""}>
        {unlocked ? "UNLOCKED" : "LOCKED"}
      </span>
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
        setPrimaryStats(result.gameModeStats || null);

        const currentIndex = availableSeasons.findIndex(
          (season) => season.id === current
        );

        const previous = currentIndex >= 0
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
        if (!cancelled) setPrimaryStats(result.gameModeStats || {});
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
        if (!cancelled) setCompareStats(result.gameModeStats || {});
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
      <section className="dz-panel">
        <h2>Season Center</h2>
        <p>Search for a PUBG player first to view season statistics.</p>
      </section>
    );
  }

  const current = aggregate(primaryStats || {});
  const previous = aggregate(compareStats || {});

  const achievements = [
    {
      icon: "⚔️",
      title: "Combat Specialist",
      description: "Reach 100 kills in a season.",
      unlocked: current.kills >= 100,
    },
    {
      icon: "🏆",
      title: "Season Champion",
      description: "Win at least 10 matches.",
      unlocked: current.wins >= 10,
    },
    {
      icon: "🎯",
      title: "Sharpshooter",
      description: "Get 50 headshot kills.",
      unlocked: current.headshotKills >= 50,
    },
    {
      icon: "💥",
      title: "Damage Dealer",
      description: "Deal 10,000 damage.",
      unlocked: current.damageDealt >= 10000,
    },
    {
      icon: "🛡️",
      title: "Top Ten Regular",
      description: "Reach the top 10 in 25 matches.",
      unlocked: current.top10s >= 25,
    },
    {
      icon: "🎖️",
      title: "Season Veteran",
      description: "Play 100 matches.",
      unlocked: current.roundsPlayed >= 100,
    },
  ];

  const chartMetrics = [
    ["kills", "Kills"],
    ["wins", "Wins"],
    ["damageDealt", "Damage"],
    ["headshotKills", "Headshots"],
    ["top10s", "Top 10"],
  ];

  const unlockedCount = achievements.filter((item) => item.unlocked).length;

  return (
    <section className="dz-section">
      <div className="dz-panel">
        <span className="dz-eyebrow">PUBG PLAYER INTELLIGENCE</span>
        <h2>Season Center</h2>
        <p>Compare seasons, track performance and unlock achievements.</p>

        <div className="dz-grid dz-grid-2" style={{ marginTop: 20 }}>
          <div>
            <label htmlFor="primary-season">SELECT SEASON</label>
            <select
              id="primary-season"
              className="dz-input"
              value={seasonId}
              onChange={(event) => setSeasonId(event.target.value)}
            >
              {seasons.map((season) => (
                <option key={season.id} value={season.id}>
                  {season.id}
                  {season.attributes?.isCurrentSeason ? " — Current Season" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="compare-season">COMPARE WITH</label>
            <select
              id="compare-season"
              className="dz-input"
              value={compareSeasonId}
              onChange={(event) => setCompareSeasonId(event.target.value)}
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

        {loading && <p>Loading season statistics...</p>}
        {error && <div className="dz-error">{error}</div>}

        {primaryStats && (
          <>
            <div style={{ marginTop: 28 }}>
              <div className="dz-panel-heading">
                <div>
                  <span className="dz-eyebrow">CURRENT SELECTION</span>
                  <h3>Season Performance</h3>
                </div>
                <span className="dz-badge">{seasonId}</span>
              </div>

              <div className="dz-stats-grid">
                <StatBox label="MATCHES" value={current.roundsPlayed} />
                <StatBox label="KILLS" value={current.kills} />
                <StatBox label="WINS" value={current.wins} />
                <StatBox label="DAMAGE" value={Math.round(current.damageDealt).toLocaleString()} />
                <StatBox label="HEADSHOTS" value={current.headshotKills} />
                <StatBox label="TOP 10" value={current.top10s} />
              </div>
            </div>

            <div style={{ marginTop: 32 }}>
              <div className="dz-panel-heading">
                <div>
                  <span className="dz-eyebrow">SEASON COMPARISON</span>
                  <h3>Performance vs Previous Season</h3>
                </div>
              </div>

              {compareLoading && <p>Loading comparison...</p>}

              {!compareSeasonId && (
                <p className="dz-muted">Choose another season to compare your performance.</p>
              )}

              {compareSeasonId && compareStats && (
                <>
                  <p className="dz-muted">
                    {seasonId} compared with {compareSeasonId}
                  </p>

                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
                      <thead>
                        <tr>
                          <th style={{ padding: 10 }}>STAT</th>
                          <th style={{ padding: 10 }}>{seasonId}</th>
                          <th style={{ padding: 10 }}>{compareSeasonId}</th>
                          <th style={{ padding: 10 }}>CHANGE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {COMPARE_METRICS.map(([key, label]) => {
                          const difference = current[key] - previous[key];

                          return (
                            <tr key={key}>
                              <td style={{ padding: 10 }}>{label}</td>
                              <td style={{ padding: 10 }}>{formatValue(current[key], key)}</td>
                              <td style={{ padding: 10 }}>{formatValue(previous[key], key)}</td>
                              <td
                                className={difference >= 0 ? "dz-green" : ""}
                                style={{ padding: 10 }}
                              >
                                {difference > 0 ? "+" : ""}
                                {Math.round(difference).toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ marginTop: 28 }}>
                    <span className="dz-eyebrow">VISUAL COMPARISON</span>
                    <h3>Season Progress Charts</h3>

                    {chartMetrics.map(([key, label]) => {
                      const a = number(current[key]);
                      const b = number(previous[key]);
                      const max = Math.max(a, b, 1);

                      return (
                        <div key={key} style={{ marginTop: 18 }}>
                          <strong>{label}</strong>

                          <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                            <div>
                              <small>{seasonId}: {formatValue(a, key)}</small>
                              <div style={{ height: 10, background: "rgba(255,255,255,0.08)", borderRadius: 10 }}>
                                <div style={{ height: "100%", width: `${(a / max) * 100}%`, background: "#69f59b", borderRadius: 10 }} />
                              </div>
                            </div>

                            <div>
                              <small>{compareSeasonId}: {formatValue(b, key)}</small>
                              <div style={{ height: 10, background: "rgba(255,255,255,0.08)", borderRadius: 10 }}>
                                <div style={{ height: "100%", width: `${(b / max) * 100}%`, background: "#7187a5", borderRadius: 10 }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div style={{ marginTop: 36 }}>
              <div className="dz-panel-heading">
                <div>
                  <span className="dz-eyebrow">PLAYER REWARDS</span>
                  <h3>Player Achievements</h3>
                  <p>{unlockedCount} of {achievements.length} achievements unlocked</p>
                </div>
                <span className="dz-badge">{Math.round((unlockedCount / achievements.length) * 100)}%</span>
              </div>

              <div className="dz-stats-grid">
                {achievements.map((achievement) => (
                  <Achievement key={achievement.title} {...achievement} />
                ))}
              </div>
            </div>

            <div style={{ marginTop: 36 }}>
              <span className="dz-eyebrow">GAME MODE BREAKDOWN</span>
              <h3>Detailed Season Statistics</h3>

              <div className="dz-grid dz-grid-2" style={{ marginTop: 16 }}>
                {MODES.filter(([mode]) => primaryStats[mode]).map(([mode, label]) => {
                  const stats = primaryStats[mode];

                  return (
                    <div className="dz-stat-card" key={mode}>
                      <h3>{label}</h3>
                      <div className="dz-stat-grid">
                        {METRICS.map(([key, title]) => (
                          <div className="dz-stat-item" key={key}>
                            <span>{title}</span>
                            <strong>{formatValue(stats[key], key)}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <p className="dz-muted" style={{ marginTop: 24 }}>
          Standard PUBG seasons only. Ranked season statistics are not included.
          Historical data availability depends on PUBG API support.
        </p>
      </div>
    </section>
  );
}
