 
"use client";

import { useState } from "react";

export default function Home() {
  const [name, setName] = useState("HAWAR1916");
  const [platform, setPlatform] = useState("xbox");
  const [player, setPlayer] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function searchPlayer(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPlayer(null);

    try {
      const response = await fetch(
        `/api/pubg/player?name=${encodeURIComponent(name)}&platform=${platform}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not find player.");
      }

      setPlayer(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <header className="header">
        <div className="logo">DROP<span>ZONE</span></div>
        <div className="status">● PUBG LIVE STATS</div>
      </header>

      <section className="hero">
        <p className="eyebrow">YOUR PUBG PERFORMANCE HUB</p>
        <h1>OWN THE<br /><span>BATTLEGROUND.</span></h1>
        <p className="subtitle">
          Track your performance. Analyze your matches.
          Become a better player.
        </p>

        <form className="search-form" onSubmit={searchPlayer}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter PUBG username"
            required
          />

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            <option value="xbox">Xbox</option>
            <option value="psn">PlayStation</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "SEARCHING..." : "SEARCH PLAYER"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      {player && (
        <section className="dashboard">
          <div className="player-heading">
            <div>
              <p className="eyebrow">PLAYER PROFILE</p>
              <h2>{player.name}</h2>
              <p className="muted">
                {player.platform.toUpperCase()} · {player.accountId}
              </p>
            </div>
            <div className="player-badge">VERIFIED DATA</div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <p>KILLS</p>
              <strong>{player.totalKills}</strong>
            </div>
            <div className="stat-card">
              <p>DAMAGE</p>
              <strong>{Number(player.totalDamage).toLocaleString("en-US")}</strong>
            </div>
            <div className="stat-card">
              <p>WINS</p>
              <strong>{player.wins}</strong>
            </div>
            <div className="stat-card">
              <p>AVG KILLS / MATCH</p>
              <strong>
                {player.analyzedMatches
                  ? (player.totalKills / player.analyzedMatches).toFixed(1)
                  : "0.0"}
              </strong>
            </div>
          </div>

          <div className="section-heading">
            <h3>RECENT MATCHES</h3>
            <span>{player.analyzedMatches} ANALYZED</span>
          </div>

          <div className="matches">
            {player.matches?.map((match, index) => (
              <div className="match-row" key={match.matchId}>
                <div className="match-number">
                  MATCH {String(index + 1).padStart(2, "0")}
                </div>
                <div>
                  <strong>{match.kills} KILLS</strong>
                  <p>{Math.round(match.damage)} DAMAGE</p>
                </div>
                <div>
                  <strong>
                    {match.winPlace === 1
                      ? "WINNER"
                      : `#${match.winPlace}`}
                  </strong>
                  <p>PLACEMENT</p>
                </div>
                <div>
                  <strong>
                    {Math.floor(match.timeSurvived / 60)} MIN
                  </strong>
                  <p>SURVIVED</p>
                </div>
              </div>
            ))}
          </div>

          <p className="footnote">
            Statistics are based on the {player.analyzedMatches} most recent
            matches successfully analyzed. Total match references: {player.matchCount}.
          </p>
        </section>
      )}

      <footer>
        DROPZONE © 2026 · BUILT FOR THE BATTLEGROUND
      </footer>
    </main>
  );
}
