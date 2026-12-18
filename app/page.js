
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
      const res = await fetch(
        `/api/pubg/player?name=${encodeURIComponent(name)}&platform=${platform}`
      );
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
    <main className="site-shell">
      <nav className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">D</span>
          <span>DROP<span className="green">ZONE</span></span>
        </a>

        <div className="nav-center">
          <span className="nav-indicator" />
          PUBG PLAYER INTELLIGENCE
        </div>

        <div className="nav-right">
          <span className="platform-label">CONSOLE EDITION</span>
          <span className="nav-version">BETA</span>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="live-dot" />
            THE ULTIMATE PUBG COMPANION
          </div>

          <h1>
            OWN THE
            <br />
            <span>BATTLEGROUND.</span>
          </h1>

          <p className="hero-description">
            Your performance. Your squad. Your next victory.
            Get closer to the data behind every match.
          </p>

          <div className="hero-meta">
            <span>01 / PLAYER INTELLIGENCE</span>
            <span className="meta-line" />
            <span>BUILT FOR CONSOLE PLAYERS</span>
          </div>
        </div>

        <div className="hero-graphic" aria-hidden="true">
          <div className="graphic-ring ring-one" />
          <div className="graphic-ring ring-two" />
          <div className="graphic-cross">+</div>
          <div className="graphic-center">
            <span className="graphic-d">D</span>
            <span className="graphic-caption">DROPZONE</span>
          </div>
          <div className="graphic-coordinate coordinate-one">68° 32' N</div>
          <div className="graphic-coordinate coordinate-two">BATTLEGROUND / 001</div>
        </div>
      </section>

      <section className="lookup-section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">01 — PLAYER DATABASE</div>
            <h2>Find your <span>player.</span></h2>
          </div>
          <div className="database-status">
            <span className="live-dot" />
            PLAYER SEARCH
          </div>
        </div>

        <div className="lookup-card">
          <div className="lookup-card-top">
            <div>
              <span className="card-index">DROPZONE / SEARCH TERMINAL</span>
              <h3>Player lookup</h3>
              <p>Enter a PUBG in-game name to retrieve the player profile.</p>
            </div>
            <div className="terminal-icon">⌕</div>
          </div>

          <form onSubmit={searchPlayer}>
            <label htmlFor="player">PUBG IN-GAME NAME</label>
            <input
              id="player"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter player name..."
              required
            />

            <div className="platform-heading">
              <label>SELECT PLATFORM</label>
              <span>SUPPORTED PLATFORMS</span>
            </div>

            <div className="platform-select">
              <button
                type="button"
                className={platform === "psn" ? "platform-option selected" : "platform-option"}
                onClick={() => setPlatform("psn")}
              >
                <span className="platform-symbol">PS</span>
                <span>PLAYSTATION</span>
                <span className="select-check">{platform === "psn" ? "✓" : ""}</span>
              </button>

              <button
                type="button"
                className={platform === "xbox" ? "platform-option selected" : "platform-option"}
                onClick={() => setPlatform("xbox")}
              >
                <span className="platform-symbol">X</span>
                <span>XBOX</span>
                <span className="select-check">{platform === "xbox" ? "✓" : ""}</span>
              </button>
            </div>

            <button className="search-button" disabled={loading || !name.trim()}>
              <span>{loading ? "SEARCHING PLAYER..." : "SEARCH PLAYER"}</span>
              <span className="button-arrow">↗</span>
            </button>
          </form>

          {error && <div className="notice error">{error}</div>}

          {result && (
            <div className="player-result">
              <div className="result-heading">
                <div>
                  <span className="section-kicker">PLAYER IDENTIFIED</span>
                  <h3>{result.name}</h3>
                </div>
                <span className="result-platform">{result.platform.toUpperCase()}</span>
              </div>

              <div className="result-data">
                <div>
                  <small>ACCOUNT ID</small>
                  <strong className="account-id">{result.accountId}</strong>
                </div>
                <div>
                  <small>MATCH REFERENCES</small>
                  <strong>{result.matchCount}</strong>
                </div>
              </div>

              <p className="result-note">
                Profile retrieved from the PUBG Game Data API.
                Match references are not lifetime statistics.
              </p>
            </div>
          )}

          <div className="lookup-footnote">
            <span>i</span>
            Use the PUBG in-game name, which may differ from the console Gamertag.
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">02 — YOUR ADVANTAGE</div>
            <h2>More than just <span>stats.</span></h2>
          </div>
          <span className="coming-label">THE DROPZONE EXPERIENCE</span>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-number">01</div>
            <div className="feature-icon">↗</div>
            <h3>PLAYER STATS</h3>
            <p>Understand your performance and follow your progress.</p>
            <span className="feature-footer">PLAYER INTELLIGENCE <span>↗</span></span>
          </article>

          <article className="feature-card featured">
            <div className="feature-number">02</div>
            <div className="feature-icon">⌘</div>
            <h3>SQUAD HUB</h3>
            <p>Bring your squad together and compare your team.</p>
            <span className="feature-footer">SQUAD PERFORMANCE <span>↗</span></span>
          </article>

          <article className="feature-card">
            <div className="feature-number">03</div>
            <div className="feature-icon">◎</div>
            <h3>MATCH INSIGHTS</h3>
            <p>Explore match information and discover new insights.</p>
            <span className="feature-footer">MATCH ANALYSIS <span>↗</span></span>
          </article>
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-icon">D</span>
          <span>DROP<span className="green">ZONE</span></span>
        </a>
        <p>UNOFFICIAL COMMUNITY COMPANION. NOT AFFILIATED WITH KRAFTON.</p>
        <span className="footer-copy">© 2026 DROPZONE</span>
      </footer>
    </main>
  );
}
