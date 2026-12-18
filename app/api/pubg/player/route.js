
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const apiKey = process.env.PUBG_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "PUBG API key is missing in server configuration." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const name = searchParams.get("name");
    const platform = searchParams.get("platform");

    if (!name || !["psn", "xbox"].includes(platform)) {
      return NextResponse.json(
        { error: "Please provide a valid player name and platform." },
        { status: 400 }
      );
    }

    const url =
      `https://api.pubg.com/shards/${platform}/players?filter[playerNames]=${encodeURIComponent(name)}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/vnd.api+json",
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.errors?.[0]?.detail || "PUBG API request failed." },
        { status: response.status }
      );
    }

    const player = data.data?.[0];

    if (!player) {
      return NextResponse.json(
        { error: "Player not found. Check the PUBG in-game name." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      name: player.attributes.name,
      accountId: player.id,
      platform,
      matchCount: player.relationships?.matches?.data?.length || 0,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Could not connect to PUBG API." },
      { status: 500 }
    );
  }
}
