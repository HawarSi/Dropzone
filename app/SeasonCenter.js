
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

const STATS = [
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

function formatValue(value, key) {
  if (value === undefined || value === null) return "—";

  if (key === "avgSurvivalTime" || key === "mostSurvivalTime") {
    const minutes = Math.floor(value / 60);
    const seconds = Math.floor(value % 60);
    return `${minutes}m ${seconds}s`;
  }

  if (key === "damageDealt" || key === "longestKill") {
    return Math.round(value).toLocaleString();
  }

  return Number(value).toLocaleString();
}

export default function SeasonCenter({ name, platform = "xbox" }) {
  const [data, setData] = useState(null);
  const [seasonId, setSeasonId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!name) {
      setData(null);
      return;
    }

    let cancelled = false;

    async function loadSeasons() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/pubg/seasons?name=${encodeURIComponent(name)}&platform=${encodeURIComponent(platform)}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load season data.");
        }

        if (!cancelled) {
          setData(result);
          setSeasonId(result.selectedSeasonId || result.currentSeasonId || "");
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSeasons();

    return () => {
      cancelled = true;
    };
  }, [name, platform]);

  useEffect(() => {
    if (!name || !seasonId) return;

    let cancelled = false;

    async function loadSelectedSeason() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/pubg/seasons?name=${encodeURIComponent(name)}&platform=${encodeURIComponent(platform)}&seasonId=${encodeURIComponent(seasonId)}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load this season.");
        }

        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSelectedSeason();

    return () => {
      cancelled = true;
    };
  }, [name, platform, seasonId]);

  if (!name) {
    return (
      <section className="dz-panel">
        <h2>Season Center</h2>
        <p>Search for a PUBG player first to view season statistics.</p>
      </section>
    );
  }

  return (
    <section className="dz-section">
      <div className="dz-panel">
        <div className="dz-section-heading">
          <div>
            <span className="dz-eyebrow">PUBG STATISTICS</span>
            <h2>Season Center</h2>
            <p>Explore standard PUBG seasons and player performance.</p>
          </div>
        </div>

        {data?.seasons?.length > 0 && (
          <div className="dz-form-group">
            <label htmlFor="season-select">Select Season</label>
            <select
              id="season-select"
              value={seasonId}
              onChange={(event) => setSeasonId(event.target.value)}
              className="dz-input"
            >
              {data.seasons.map((season) => (
                <option key={season.id} value={season.id}>
                  {season.id}
                  {season.attributes?.isCurrentSeason ? " — Current Season" : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        {loading && <p>Loading season statistics...</p>}

        {error && (
          <div className="dz-error">
            {error}
          </div>
        )}

        {!loading && data?.gameModeStats && (
          <div className="dz-season-content">
            <div className="dz-section-heading">
              <h3>Season Performance</h3>
              <span className="dz-badge">{seasonId}</span>
            </div>

            <div className="dz-grid dz-grid-2">
              {MODES.filter(([mode]) => data.gameModeStats[mode]).map(
                ([mode, label]) => {
                  const stats = data.gameModeStats[mode];

                  return (
                    <div className="dz-stat-card" key={mode}>
                      <h3>{label}</h3>
                      <div className="dz-stat-grid">
                        {STATS.map(([key, title]) => (
                          <div className="dz-stat-item" key={key}>
                            <span>{title}</span>
                            <strong>{formatValue(stats[key], key)}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {!MODES.some(([mode]) => data.gameModeStats[mode]) && (
              <p>No statistics found for this season.</p>
            )}
          </div>
        )}

        <p className="dz-muted">
          Standard PUBG seasons only. Ranked season statistics are not included.
        </p>
      </div>
    </section>
  );
}
