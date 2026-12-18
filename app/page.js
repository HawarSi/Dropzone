
"use client";

import { useState } from "react";

const navigation = [
  { id: "overview", icon: "◈", label: "Overview" },
  { id: "profile", icon: "◎", label: "Player Profile" },
  { id: "analytics", icon: "⌁", label: "Performance Analytics" },
  { id: "matches", icon: "▤", label: "Match History" },
  { id: "squad", icon: "⌘", label: "Squad Hub" },
  { id: "leaderboards", icon: "♛", label: "Leaderboards" },
  { id: "settings", icon: "⚙", label: "Settings" },
];

function StatCard({ label, value, detail, icon }) {
  return (
    <div className="dz-stat-card">
      <div className="dz-stat-top">
        <span>{label}</span>
        <span className="dz-stat-icon">{icon}</span>
      </div>
      <div className="dz-stat-value">{value}</div>
      <div className="dz-stat-detail">{detail}</div>
    </div>
  );
}

function PageIntro({ title, accent, description }) {
  return (
    <div className="dz-page-intro">
      <span className="dz-eyebrow">DROPZONE / PLAYER INTELLIGENCE</span>
      <h2>{title} <span>{accent}</span></h2>
      <p>{description}</p>
    </div>
  );
}

function EmptyMessage({ onClick }) {
  return (
    <div className="dz-empty">
      <p>Search for a player to view this data.</p>
      <button className="dz-primary-button" onClick={onClick}>
        FIND PLAYER ↗
      </button>
    </div>
  );
}

function MatchTable({ matches }) {
  if (!matches.length) {
    return <div className="dz-no-data">No analyzed matches available.</div>;
  }

  return (
    <div className="dz-match-list">
      <div className="dz-match-header">
        <span>MATCH</span>
        <span>KILLS</span>
        <span>DAMAGE</span>
        <span>PLACEMENT</span>
        <span>SURVIVED</span>
      </div>

      {matches.map((match, index) => (
        <div className="dz-match-row" key={match.matchId || index}>
          <strong>#{index + 1}</strong>
          <strong className="dz-green">{match.kills ?? 0}</strong>
          <strong>{Math.round(match.damage || 0).toLocaleString("en-US")}</strong>
          <strong className={match.winPlace === 1 ? "dz-green" : ""}>
            {match.winPlace === 1
              ? "WINNER"
              : match.winPlace
                ? `#${match.winPlace}`
                : "N/A"}
          </strong>
          <strong>
            {Math.floor((match.timeSurvived || 0) / 60)} MIN
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [platform, setPlatform] = useState("xbox");
  const [name, setName] = useState("HAWAR1916");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState("overview");

  async function searchPlayer(e) {
    if (e) e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(
        `/api/pubg/player?name=${encodeURIComponent(name)}&platform=${platform}`
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Player lookup failed");
      }

      setResult(data);
      setActivePage("overview");
    } catch (err) {
      setError(err.message || "Player lookup failed");
    } finally {
      setLoading(false);
    }
  }

  const matches = result?.matches || [];
  const analyzed = result?.analyzedMatches || 0;
  const kills = result?.totalKills || 0;
  const damage = result?.totalDamage || 0;
  const wins = result?.wins || 0;

  const averageKills = analyzed
    ? (kills / analyzed).toFixed(1)
    : "0.0";

  const averageDamage = analyzed
    ? Math.round(damage / analyzed)
    : 0;

  const winRate = analyzed
    ? ((wins / analyzed) * 100).toFixed(1)
    : "0.0";

  const maxKills = Math.max(
    1,
    ...matches.map((m) => Number(m.kills) || 0)
  );

  const bestMatch = matches.length
    ? matches.reduce((best, current) =>
        (Number(current.kills) || 0) > (Number(best.kills) || 0)
          ? current
          : best
      )
    : null;

  const bestPlacement = matches.length
    ? Math.min(
        ...matches
          .map((m) => Number(m.winPlace))
          .filter((place) => place > 0)
      )
    : null;

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-US");

  function pageTitle() {
    return (
      navigation.find((item) => item.id === activePage)?.label ||
      "Overview"
    );
  }

  function StatisticsCards() {
    return (
      <section className="dz-stats-grid">
        <StatCard
          label="TOTAL KILLS"
          value={formatNumber(kills)}
          detail={`${analyzed} analyzed matches`}
          icon="✕"
        />
        <StatCard
          label="TOTAL DAMAGE"
          value={formatNumber(Math.round(damage))}
          detail="Recent match damage"
          icon="◈"
        />
        <StatCard
          label="TOTAL WINS"
          value={formatNumber(wins)}
          detail="Analyzed matches"
          icon="♛"
        />
        <StatCard
          label="AVG KILLS / MATCH"
          value={averageKills}
          detail="Recent match average"
          icon="↗"
        />
        <StatCard
          label="WIN RATE"
          value={`${winRate}%`}
          detail="Wins divided by analyzed matches"
          icon="🏆"
        />
        <StatCard
          label="AVG DAMAGE"
          value={formatNumber(averageDamage)}
          detail="Damage per analyzed match"
          icon="⚡"
        />
      </section>
    );
  }

  function PerformanceChart() {
    return (
      <div className="dz-chart">
        {matches.slice(0, 10).reverse().map((match, index) => {
          const value = Number(match.kills) || 0;

          return (
            <div
              className="dz-chart-column"
              key={match.matchId || index}
            >
              <strong>{value}</strong>
              <div className="dz-chart-track">
                <div
                  className="dz-chart-bar"
                  style={{
                    height: `${Math.max(5, (value / maxKills) * 100)}%`,
                  }}
                />
              </div>
              <small>M{index + 1}</small>
            </div>
          );
        })}
      </div>
    );
  }

  function PerformanceSummary() {
    return (
      <div className="dz-panel dz-summary">
        <div className="dz-panel-heading">
          <div>
            <span className="dz-eyebrow">PLAYER REPORT</span>
            <h3>Performance summary</h3>
          </div>
        </div>

        <div className="dz-summary-row">
          <span>Matches analyzed</span>
          <strong>{analyzed}</strong>
        </div>
        <div className="dz-summary-row">
          <span>Average kills</span>
          <strong>{averageKills}</strong>
        </div>
        <div className="dz-summary-row">
          <span>Win rate</span>
          <strong className="dz-green">{winRate}%</strong>
        </div>
        <div className="dz-summary-row">
          <span>Average damage</span>
          <strong>{formatNumber(averageDamage)}</strong>
        </div>
        <div className="dz-summary-row">
          <span>Best placement</span>
          <strong>{bestPlacement ? `#${bestPlacement}` : "N/A"}</strong>
        </div>
        <div className="dz-summary-row">
          <span>K/D ratio</span>
          <strong>Not available</strong>
        </div>

        <div className="dz-summary-note">
          Statistics cover analyzed recent matches, not lifetime performance.
          K/D requires reliable death data that is not currently supplied.
        </div>
      </div>
    );
  }

  return (
    <main className="dz-app">
      <aside className="dz-sidebar">
        <a
          className="dz-brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setActivePage("overview");
          }}
        >
          <span className="dz-brand-icon">D</span>
          <span>DROP<span>ZONE</span></span>
        </a>

        <div className="dz-sidebar-label">MAIN MENU</div>

        <nav className="dz-navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`dz-nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="dz-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {activePage === item.id && (
                <span className="dz-nav-active" />
              )}
            </button>
          ))}
        </nav>

        <div className="dz-sidebar-bottom">
          <div className="dz-status">
            <span className="dz-live-dot" />
            SYSTEM OPERATIONAL
          </div>
          <div className="dz-version">DROPZONE / BETA 3.0</div>
        </div>
      </aside>

      <section className="dz-main">
        <header className="dz-topbar">
          <div>
            <div className="dz-breadcrumb">
              DROPZONE <span>/</span> {pageTitle().toUpperCase()}
            </div>
            <h1>{pageTitle()}</h1>
          </div>

          <div className="dz-topbar-right">
            <div className="dz-console-badge">CONSOLE EDITION</div>
            <div className="dz-user-badge">D</div>
          </div>
        </header>

        <div className="dz-content">
          {activePage === "overview" && (
            <>
              <section className="dz-welcome">
                <div>
                  <div className="dz-eyebrow">
                    <span className="dz-live-dot" />
                    PLAYER INTELLIGENCE PLATFORM
                  </div>
                  <h2>OWN THE <span>BATTLEGROUND.</span></h2>
                  <p>
                    Your performance. Your squad. Your next victory.
                    Everything you need to understand your game.
                  </p>
                </div>

                <div className="dz-welcome-mark">
                  <div className="dz-mark-ring">
                    <span>D</span>
                  </div>
                  <small>DROPZONE / 001</small>
                </div>
              </section>

              {!result ? (
                <section className="dz-empty">
                  <div className="dz-section-heading">
                    <div>
                      <span className="dz-eyebrow">PLAYER DATABASE</span>
                      <h2>Connect your <span>player profile.</span></h2>
                    </div>
                    <span className="dz-section-tag">01 / PLAYER LOOKUP</span>
                  </div>

                  <p>
                    Search your PUBG player name to load your performance
                    dashboard.
                  </p>

                  <button
                    className="dz-primary-button"
                    onClick={() => setActivePage("profile")}
                  >
                    FIND YOUR PLAYER <span>↗</span>
                  </button>
                </section>
              ) : (
                <>
                  <section className="dz-player-banner">
                    <div>
                      <span className="dz-eyebrow">
                        ACTIVE PLAYER PROFILE
                      </span>
                      <h2>{result.name}</h2>
                      <p>
                        {result.platform.toUpperCase()} PLAYER · PUBG CONSOLE
                      </p>
                    </div>

                    <button
                      className="dz-outline-button"
                      onClick={() => setActivePage("profile")}
                    >
                      CHANGE PLAYER ↗
                    </button>
                  </section>

                  <StatisticsCards />

                  <section className="dz-dashboard-grid">
                    <div className="dz-panel dz-performance">
                      <div className="dz-panel-heading">
                        <div>
                          <span className="dz-eyebrow">
                            PERFORMANCE DATA
                          </span>
                          <h3>Kill performance</h3>
                        </div>
                        <span className="dz-panel-tag">RECENT MATCHES</span>
                      </div>

                      {matches.length > 0 ? (
                        <PerformanceChart />
                      ) : (
                        <div className="dz-no-data">
                          No match data available.
                        </div>
                      )}
                    </div>

                    <PerformanceSummary />
                  </section>

                  {bestMatch && (
                    <section className="dz-panel dz-recent">
                      <div className="dz-panel-heading">
                        <div>
                          <span className="dz-eyebrow">
                            PERSONAL RECORD
                          </span>
                          <h3>Best recent match</h3>
                        </div>
                        <span className="dz-panel-tag">TOP PERFORMANCE</span>
                      </div>

                      <div className="dz-summary-row">
                        <span>Highest kills</span>
                        <strong className="dz-green">
                          {bestMatch.kills || 0}
                        </strong>
                      </div>
                      <div className="dz-summary-row">
                        <span>Damage dealt</span>
                        <strong>
                          {formatNumber(Math.round(bestMatch.damage || 0))}
                        </strong>
                      </div>
                      <div className="dz-summary-row">
                        <span>Final placement</span>
                        <strong>
                          {bestMatch.winPlace
                            ? `#${bestMatch.winPlace}`
                            : "N/A"}
                        </strong>
                      </div>
                    </section>
                  )}

                  <section className="dz-panel dz-recent">
                    <div className="dz-panel-heading">
                      <div>
                        <span className="dz-eyebrow">BATTLE RECORD</span>
                        <h3>Recent matches</h3>
                      </div>
                      <button
                        className="dz-text-button"
                        onClick={() => setActivePage("matches")}
                      >
                        VIEW ALL ↗
                      </button>
                    </div>

                    <MatchTable matches={matches.slice(0, 5)} />
                  </section>
                </>
              )}
            </>
          )}

          {activePage === "profile" && (
            <section className="dz-panel dz-lookup-panel">
              <div className="dz-panel-heading">
                <div>
                  <span className="dz-eyebrow">
                    PLAYER DATABASE / SEARCH TERMINAL
                  </span>
                  <h2>Find your <span>player.</span></h2>
                  <p>
                    Enter your PUBG in-game name to retrieve your player
                    profile.
                  </p>
                </div>
                <span className="dz-lookup-icon">⌕</span>
              </div>

              <form onSubmit={searchPlayer} className="dz-search-form">
                <label htmlFor="player-name">PUBG IN-GAME NAME</label>
                <input
                  id="player-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter player name..."
                  required
                />

                <label>SELECT PLATFORM</label>

                <div className="dz-platforms">
                  <button
                    type="button"
                    className={platform === "psn" ? "selected" : ""}
                    onClick={() => setPlatform("psn")}
                  >
                    <strong>PS</strong> PLAYSTATION
                    {platform === "psn" && <span>✓</span>}
                  </button>

                  <button
                    type="button"
                    className={platform === "xbox" ? "selected" : ""}
                    onClick={() => setPlatform("xbox")}
                  >
                    <strong>X</strong> XBOX
                    {platform === "xbox" && <span>✓</span>}
                  </button>
                </div>

                <button
                  className="dz-primary-button dz-search-submit"
                  disabled={loading || !name.trim()}
                >
                  {loading ? "SEARCHING PLAYER..." : "SEARCH PLAYER"}
                  <span>↗</span>
                </button>
              </form>

              {error && <div className="dz-error">{error}</div>}

              {result && (
                <div className="dz-profile-result">
                  <div className="dz-profile-heading">
                    <div>
                      <span className="dz-eyebrow">PLAYER IDENTIFIED</span>
                      <h3>{result.name}</h3>
                    </div>
                    <span className="dz-platform-label">
                      {result.platform.toUpperCase()}
                    </span>
                  </div>

                  <div className="dz-profile-info">
                    <div>
                      <small>ACCOUNT ID</small>
                      <strong>{result.accountId}</strong>
                    </div>
                    <div>
                      <small>MATCH REFERENCES</small>
                      <strong>{result.matchCount}</strong>
                    </div>
                  </div>

                  <p className="dz-data-note">
                    Profile successfully retrieved from PUBG API.
                  </p>

                  <button
                    className="dz-primary-button"
                    onClick={() => setActivePage("overview")}
                  >
                    VIEW DASHBOARD <span>↗</span>
                  </button>
                </div>
              )}
            </section>
          )}

          {activePage === "analytics" && (
            <>
              <PageIntro
                title="Performance"
                accent="Analytics."
                description="Explore your recent match performance and combat statistics."
              />

              {!result ? (
                <EmptyMessage onClick={() => setActivePage("profile")} />
              ) : (
                <>
                  <StatisticsCards />

                  <section className="dz-dashboard-grid">
                    <div className="dz-panel dz-performance">
                      <div className="dz-panel-heading">
                        <div>
                          <span className="dz-eyebrow">COMBAT DATA</span>
                          <h3>Kills per match</h3>
                        </div>
                      </div>
                      <PerformanceChart />
                    </div>

                    <PerformanceSummary />
                  </section>

                  {bestMatch && (
                    <section className="dz-panel dz-recent">
                      <span className="dz-eyebrow">PERSONAL RECORD</span>
                      <h3>Best recent match</h3>
                      <div className="dz-summary-row">
                        <span>Highest kills</span>
                        <strong className="dz-green">
                          {bestMatch.kills || 0}
                        </strong>
                      </div>
                      <div className="dz-summary-row">
                        <span>Damage</span>
                        <strong>
                          {formatNumber(Math.round(bestMatch.damage || 0))}
                        </strong>
                      </div>
                    </section>
                  )}
                </>
              )}
            </>
          )}

          {activePage === "matches" && (
            <>
              <PageIntro
                title="Recent"
                accent="Matches."
                description="Review your analyzed PUBG match history."
              />

              {!result ? (
                <EmptyMessage onClick={() => setActivePage("profile")} />
              ) : (
                <section className="dz-panel dz-recent">
                  <div className="dz-panel-heading">
                    <div>
                      <span className="dz-eyebrow">BATTLE RECORD</span>
                      <h3>{analyzed} analyzed matches</h3>
                    </div>
                  </div>

                  <MatchTable matches={matches} />

                  <p className="dz-data-note">
                    Only successfully analyzed recent matches are shown.
                    This is not lifetime history.
                  </p>
                </section>
              )}
            </>
          )}

          {activePage === "squad" && (
            <PageIntro
              title="Squad"
              accent="Hub."
              description="Squad comparisons and team performance tools are planned for a future update."
            />
          )}

          {activePage === "leaderboards" && (
            <PageIntro
              title="Global"
              accent="Leaderboards."
              description="Community rankings and player comparisons are planned for a future update."
            />
          )}

          {activePage === "settings" && (
            <section className="dz-panel">
              <PageIntro
                title="Platform"
                accent="Settings."
                description="Choose your console platform in Player Profile when searching for a player."
              />
              <div className="dz-summary-row">
                <span>Current platform</span>
                <strong>{platform.toUpperCase()}</strong>
              </div>
              <div className="dz-summary-row">
                <span>Dashboard version</span>
                <strong>3.0 BETA</strong>
              </div>
              <div className="dz-summary-row">
                <span>Data source</span>
                <strong>PUBG API</strong>
              </div>
            </section>
          )}

          <footer className="dz-footer">
            <span>
              DROP<span className="dz-green">ZONE</span> / PLAYER INTELLIGENCE
            </span>
            <span>
              UNOFFICIAL COMMUNITY COMPANION · NOT AFFILIATED WITH KRAFTON
            </span>
            <span>© 2026 DROPZONE</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
