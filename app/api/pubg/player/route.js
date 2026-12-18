
import { NextResponse } from "next/server";

const MAP_NAMES = {
  Baltic_Main: "Erangel",
  Chimera_Main: "Paramo",
  Desert_Main: "Miramar",
  DihorOtok_Main: "Vikendi",
  Erangel_Main: "Erangel",
  Heaven_Main: "Haven",
  Kiki_Main: "Deston",
  Range_Main: "Camp Jackal",
  Savage_Main: "Sanhok",
  Summerland_Main: "Sanhok",
  Tiger_Main: "Taego",
  Neon_Main: "Rondo",
  Boardwalk_Main: "Haven",
};

function formatMap(mapName) {
  if (!mapName) return "Unknown";
  return MAP_NAMES[mapName] || mapName.replace("_Main", "");
}

function formatGameMode(mode) {
  if (!mode) return "Unknown";

  return mode
    .replace("normal-", "")
    .replace("-fpp", " FPP")
    .replace("solo", "Solo")
    .replace("duo", "Duo")
    .replace("squad", "Squad")
    .replace("war", "War")
    .toUpperCase();
}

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
    const name = searchParams.get("name")?.trim();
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
        {
          error:
            playerData.errors?.[0]?.detail || "PUBG API error.",
        },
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

    // Fetch the 10 latest matches in parallel.
    const recentMatchIds = matchIds.slice(0, 10);

    const matchResults = await Promise.all(
      recentMatchIds.map(async (matchId) => {
        try {
          const response = await fetch(
            `https://api.pubg.com/shards/${platform}/matches/${matchId}`,
            {
              headers,
              cache: "no-store",
            }
          );

          if (!response.ok) return null;

          const data = await response.json();
          const matchAttributes = data.data?.attributes || {};

          const participant = data.included?.find(
            (item) =>
              item.type === "participant" &&
              item.attributes?.stats?.playerId === player.id
          );

          if (!participant) return null;

          const stats = participant.attributes?.stats || {};

          return {
            matchId,

            mapName: formatMap(matchAttributes.mapName),
            gameMode: formatGameMode(matchAttributes.gameMode),

            createdAt: matchAttributes.createdAt || null,
            matchDuration: matchAttributes.duration || 0,

            kills: stats.kills ?? 0,
            assists: stats.assists ?? 0,
            headshotKills: stats.headshotKills ?? 0,
            damage: stats.damageDealt ?? 0,
            DBNOs: stats.DBNOs ?? 0,
            revives: stats.revives ?? 0,

            longestKill: stats.longestKill ?? 0,
            winPlace: stats.winPlace ?? null,
            timeSurvived: stats.timeSurvived ?? 0,
          };
        } catch (error) {
          console.error("Match retrieval failed:", matchId, error);
          return null;
        }
      })
    );

    const matches = matchResults
      .filter(Boolean)
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );

    const totalKills = matches.reduce(
      (sum, match) => sum + match.kills,
      0
    );

    const totalDamage = matches.reduce(
      (sum, match) => sum + match.damage,
      0
    );

    const totalAssists = matches.reduce(
      (sum, match) => sum + match.assists,
      0
    );

    const totalHeadshots = matches.reduce(
      (sum, match) => sum + match.headshotKills,
      0
    );

    const totalDBNOs = matches.reduce(
      (sum, match) => sum + match.DBNOs,
      0
    );

    const totalSurvivalTime = matches.reduce(
      (sum, match) => sum + match.timeSurvived,
      0
    );

    const wins = matches.filter(
      (match) => match.winPlace === 1
    ).length;

    const analyzedMatches = matches.length;

    const averageKills = analyzedMatches
      ? Number((totalKills / analyzedMatches).toFixed(2))
      : 0;

    const averageDamage = analyzedMatches
      ? Math.round(totalDamage / analyzedMatches)
      : 0;

    const averageSurvival = analyzedMatches
      ? Math.round(totalSurvivalTime / analyzedMatches)
      : 0;

    const winRate = analyzedMatches
      ? Number(((wins / analyzedMatches) * 100).toFixed(1))
      : 0;

    const bestMatch = matches.length
      ? matches.reduce((best, current) =>
          current.kills > best.kills ? current : best
        )
      : null;

    return NextResponse.json({
      name: player.attributes.name,
      accountId: player.id,
      platform,

      matchCount: matchIds.length,
      analyzedMatches,

      totalKills,
      totalDamage: Math.round(totalDamage),
      totalAssists,
      totalHeadshots,
      totalDBNOs,
      totalSurvivalTime,

      averageKills,
      averageDamage,
      averageSurvival,
      winRate,

      wins,
      bestMatch,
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
