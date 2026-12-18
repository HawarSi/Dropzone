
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
    const name = searchParams.get("name")?.trim();
    const platform = searchParams.get("platform");
    const requestedSeason = searchParams.get("seasonId");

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

    const base = `https://api.pubg.com/shards/${platform}`;

    const playerResponse = await fetch(
      `${base}/players?filter[playerNames]=${encodeURIComponent(name)}`,
      { headers, cache: "no-store" }
    );

    const playerData = await playerResponse.json();

    if (!playerResponse.ok) {
      return NextResponse.json(
        { error: playerData.errors?.[0]?.detail || "Player lookup failed." },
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

    const seasonsResponse = await fetch(`${base}/seasons`, {
      headers,
      next: { revalidate: 86400 },
    });

    const seasonsData = await seasonsResponse.json();

    if (!seasonsResponse.ok) {
      return NextResponse.json(
        { error: "Could not retrieve PUBG seasons." },
        { status: seasonsResponse.status }
      );
    }

    const seasons = (seasonsData.data || []).map((season) => ({
      id: season.id,
      isCurrentSeason: season.attributes?.isCurrentSeason === true,
      isOffseason: season.attributes?.isOffseason === true,
    }));

    const currentSeason = seasons.find(
      (season) => season.isCurrentSeason
    );

    const seasonId = requestedSeason || currentSeason?.id;

    if (!seasonId || !seasons.some((season) => season.id === seasonId)) {
      return NextResponse.json(
        { error: "Selected season is not available." },
        { status: 404 }
      );
    }

    const statsResponse = await fetch(
      `${base}/players/${player.id}/seasons/${encodeURIComponent(seasonId)}`,
      { headers, cache: "no-store" }
    );

    const statsData = await statsResponse.json();

    if (!statsResponse.ok) {
      return NextResponse.json(
        {
          error:
            statsData.errors?.[0]?.detail ||
            "Season statistics are not available for this player.",
          seasons,
          currentSeasonId: currentSeason?.id || null,
          selectedSeasonId: seasonId,
        },
        { status: statsResponse.status }
      );
    }

    const gameModeStats =
      statsData.data?.attributes?.gameModeStats || {};

    return NextResponse.json({
      player: {
        name: player.attributes.name,
        accountId: player.id,
        platform,
      },
      seasons,
      currentSeasonId: currentSeason?.id || null,
      selectedSeasonId: seasonId,
      gameModeStats,
    });
  } catch (error) {
    console.error("Season API error:", error);

    return NextResponse.json(
      { error: "Could not retrieve season statistics." },
      { status: 500 }
    );
  }
}
