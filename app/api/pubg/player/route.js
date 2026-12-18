
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const apiKey = process.env.PUBG_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "PUBG API key is missing." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");
    const platform = searchParams.get("platform");

    if (!name || !["psn", "xbox"].includes(platform)) {
      return NextResponse.json(
        { error: "Invalid player name or platform." },
        { status: 400 }
      );
    }

    const headers = {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/vnd.api+json",
    };

    const playerUrl =
      `https://api.pubg.com/shards/${platform}/players?filter[playerNames]=${encodeURIComponent(name)}`;

    const playerResponse = await fetch(playerUrl, {
      headers,
      cache: "no-store",
    });

    const playerData = await playerResponse.json();

    if (!playerResponse.ok) {
      return NextResponse.json(
        { error: playerData.errors?.[0]?.detail || "PUBG API error." },
        { status: playerResponse.status }
      );
    }

    const player = playerData.data?.[0];

    if (!player) {
      return NextResponse.json(
        { error: "Player not found." },
        { status: 404 }
      );
    }

    const matchIds =
      player.relationships?.matches?.data?.map((match) => match.id) || [];

    const matches = [];

    for (const matchId of matchIds.slice(0, 10)) {
      const matchResponse = await fetch(
        `https://api.pubg.com/shards/${platform}/matches/${matchId}`,
        {
          headers,
          cache: "no-store",
        }
      );

      if (!matchResponse.ok) continue;

      const matchData = await matchResponse.json();

      const participant = matchData.included?.find(
        (item) =>
          item.type === "participant" &&
          item.attributes?.stats?.playerId === player.id
      );

      if (!participant) continue;

      const stats = participant.attributes.stats;

      matches.push({
        matchId,
        kills: stats.kills ?? 0,
        damage: stats.damageDealt ?? 0,
        winPlace: stats.winPlace ?? null,
        gameMode: stats.gameMode ?? "Unknown",
        timeSurvived: stats.timeSurvived ?? 0,
      });
    }

    const totalKills = matches.reduce(
      (sum, match) => sum + match.kills,
      0
    );

    const totalDamage = matches.reduce(
      (sum, match) => sum + match.damage,
      0
    );

    const wins = matches.filter(
      (match) => match.winPlace === 1
    ).length;

    return NextResponse.json({
      name: player.attributes.name,
      accountId: player.id,
      platform,
      matchCount: matchIds.length,
      analyzedMatches: matches.length,
      totalKills,
      totalDamage: Math.round(totalDamage),
      wins,
      matches,
    });
  } catch (error) {
    console.error("PUBG API error:", error);

    return NextResponse.json(
      { error: "Could not retrieve PUBG match data." },
      { status: 500 }
    );
  }
}
