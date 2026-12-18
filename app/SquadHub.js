"use client";

import { useState } from "react";

export default function SquadHub() {
  const [players, setPlayers] = useState([]);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState("psn");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function addPlayer(e) {
    e.preventDefault();

    if (!name.trim()) return;
    if (players.length >= 4) {
      setError("Your squad can have a maximum of 4 players.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/pubg/player?name=${encodeURIComponent(name.trim())}&platform=${platform}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Player could not be found.");
      }

      if (players.some(
        (player) =>
          player.name.toLowerCase() === data.name.toLowerCase() &&
          player.platform === platform
      )) {
        throw new Error("This player is already in your squad.");
      }

      setPlayers((current) => [...current, { ...data, platform }]);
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
      kills: result.kills + (player.totalKills || 0),
      damage: result.damage + (player.totalDamage || 0),
      wins: result.wins + (player.wins || 0),
      headshots: result.headshots + (player.totalHeadshots || 0),
      assists: result.assists + (player.totalAssists || 0),
    }),
    { kills: 0, damage: 0, wins: 0, headshots: 0, assists: 0 }
  );

  function getRole(player) {
    const kills = player.totalKills || 0;
    const assists = player.totalAssists || 0;
    const headshots = player.totalHeadshots || 0;

    if (players.length === 1) return "Awaiting teammates";
    if (headshots > kills * 0.35) return "Sharpshooter";
    if (assists > kills) return "Support";
    return "Fragger";
  }

  const bestPlayer = [...players].sort(
    (a, b) => (b.totalKills || 0) - (a.totalKills || 0)
  )[0];

  const averageDamage = players.length
    ? Math.round(totals.damage / players.length)
    : 0;

  return (
    <div className="space-y-6">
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
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080d12] px-4 py-3 text-white outline-none focus:border-lime-400"
          />

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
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
          the available recent match statistics.
        </p>
      </section>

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
                className="rounded-2xl border border-white/10 bg-[#111820] p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-lime-400">
                      {player.platform === "psn" ? "PlayStation" : "Xbox"}
                    </p>
                    <h4 className="mt-1 text-xl font-black text-white">
                      {player.name}
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                      {getRole(player)}
                    </p>
                  </div>

                  <button
                    onClick={() => removePlayer(index)}
                    className="rounded-lg border border-white/10 px-3 py-1 text-xs text-gray-400 hover:border-red-400 hover:text-red-400"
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
                  <Stat label="Matches" value={player.analyzedMatches || player.matchCount} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {players.length > 0 && (
        <>
          <section className="rounded-2xl border border-white/10 bg-[#111820] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
              Team Analytics
            </p>
            <h3 className="mt-2 text-xl font-black text-white">
              Squad Statistics
            </h3>

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label="Team Kills" value={totals.kills} />
              <Stat label="Team Damage" value={totals.damage} />
              <Stat label="Team Wins" value={totals.wins} />
              <Stat label="Team Headshots" value={totals.headshots} />
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <Stat label="Team Assists" value={totals.assists} />
              <Stat label="Average Damage / Player" value={averageDamage} />
            </div>
          </section>

          {bestPlayer && (
            <section className="rounded-2xl border border-lime-400/30 bg-gradient-to-br from-lime-400/10 to-[#111820] p-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
                Top Performer
              </p>
              <h3 className="mt-2 text-2xl font-black text-white">
                {bestPlayer.name}
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Highest total kills among your current squad members.
              </p>
              <div className="mt-4 flex flex-wrap gap-6">
                <div>
                  <p className="text-2xl font-black text-lime-400">
                    {bestPlayer.totalKills || 0}
                  </p>
                  <p className="text-xs text-gray-400">Kills</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">
                    {bestPlayer.totalDamage || 0}
                  </p>
                  <p className="text-xs text-gray-400">Damage</p>
                </div>
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-white/10 bg-[#111820] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-lime-400">
              Squad Report
            </p>
            <h3 className="mt-2 text-xl font-black text-white">
              Team Performance Summary
            </h3>
            <p className="mt-3 text-sm leading-7 text-gray-300">
              Your squad currently has {players.length} member
              {players.length === 1 ? "" : "s"} with a combined total of{" "}
              <strong className="text-lime-400">{totals.kills} kills</strong>,
              {" "}<strong className="text-lime-400">{totals.damage} damage</strong>
              {" "}and <strong className="text-lime-400">{totals.wins} wins</strong>
              {" "}across the analyzed recent matches.
            </p>
            <p className="mt-3 text-xs text-gray-500">
              Player roles are estimated from available kills, assists and
              headshots. Statistics are based on analyzed recent matches, not
              lifetime totals.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-white/5 bg-[#080d12] p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-2 text-xl font-black text-white">
        {Number(value || 0).toLocaleString()}
      </p>
    </div>
  );
}
