 "use client";

import { useState } from "react";

export default function Home() {
  const [platform, setPlatform] = useState("xbox");
  const [name, setName] = useState("Hawar1916");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function searchPlayer(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/pubg/player?name=${encodeURIComponent(name)}&platform=${platform}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Player lookup failed");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <nav className="nav">
        <div className="brand"><span className="mark">⌖</span><span>DROPZONE</span></div>
        <span className="nav-tag">PUBG COMPANION</span>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span className="pulse" /> PLAYER INTELLIGENCE</div>
        <h1>Your stats.<br /><em>Your squad.</em></h1>
        <p className="intro">Track your performance, find your edge, and bring your squad together.</p>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div><div className="eyebrow">PLAYER LOOKUP</div><h2>Find a player</h2></div>
          <span className="live-tag">API CONNECTOR</span>
        </div>
        <form onSubmit={searchPlayer}>
          <label htmlFor="player">PUBG in-game name</label>
          <input id="player" value={name} onChange={e => setName(e.target.value)} placeholder="Enter PUBG username" required />
          <label>Platform</label>
          <div className="platforms">
            <button type="button" className={platform === "psn" ? "choice active" : "choice"} onClick={() => setPlatform("psn")}>PlayStation</button>
            <button type="button" className={platform === "xbox" ? "choice active" : "choice"} onClick={() => setPlatform("xbox")}>Xbox</button>
          </div>
          <button className="submit" disabled={loading || !name.trim()}>{loading ? "Searching…" : "Search player  ↗"}</button>
        </form>

        {error && <div className="notice error">{error}</div>}
        {result && (
          <div className="result">
            <div className="result-top"><div><div className="eyebrow">PLAYER FOUND</div><h3>{result.name}</h3></div><span className="live-tag">{result.platform.toUpperCase()}</span></div>
            <div className="result-grid">
              <div><small>ACCOUNT ID</small><strong className="account">{result.accountId}</strong></div>
              <div><small>RECENT MATCH REFERENCES</small><strong>{result.matchCount}</strong></div>
            </div>
            <p className="muted">Player profile retrieved from the official PUBG Game Data API. Match references are not the same as lifetime statistics.</p>
          </div>
        )}
        <p className="footnote">Use the player's PUBG in-game name, not necessarily their console Gamertag. Demo values are not displayed as real statistics.</p>
      </section>

      <section className="feature-row">
        <div><span>01</span><b>Player stats</b><small>K/D · wins · damage</small></div>
        <div><span>02</span><b>Squad hub</b><small>Compare your team</small></div>
        <div><span>03</span><b>Match insights</b><small>Recent match data</small></div>
      </section>
      <footer>DROPZONE <span>UNOFFICIAL COMMUNITY COMPANION · NOT AFFILIATED WITH KRAFTON</span></footer>
    </main>
  );
}
