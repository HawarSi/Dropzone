# DropZone starter

A Next.js starter for a PUBG community companion with PSN and Xbox player lookup.

## 1. Requirements
- Node.js 20+
- A PUBG Developer API key from https://developer.pubg.com/

## 2. Run locally
```bash
npm install
cp .env.example .env.local
```
Put your **rotated** PUBG API key in `.env.local`:
```env
PUBG_API_KEY=your_new_key_here
```
Then:
```bash
npm run dev
```
Open http://localhost:3000.

## 3. Test
The search form starts with `Hawar1916` and Xbox selected. Select PSN or Xbox and search.
The backend endpoint is:
`/api/pubg/player?name=Hawar1916&platform=xbox`

## Security
- Never commit `.env.local`.
- Never use `NEXT_PUBLIC_PUBG_API_KEY`.
- The API key is only read by the server route.
- The API key previously pasted into chat should be revoked/rotated before use.

## Scope of this first build
This version implements player lookup and returns the PUBG account ID plus the number of recent match references. It does not yet calculate lifetime K/D, wins, damage or headshot rate. Those require season stats and/or match/telemetry processing.

## Deploy
Push this folder to a private GitHub repository, import it into Vercel, and add `PUBG_API_KEY` under Project Settings → Environment Variables for Production (and Preview if needed). Redeploy after adding the variable.

PUBG API docs:
- https://documentation.pubg.com/en/getting-started.html
- https://documentation.pubg.com/en/api-keys.html
