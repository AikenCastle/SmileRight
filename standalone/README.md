# Smile Right — Standalone

AI-powered teeth whitening and gap filling for photos and videos.
Single Node.js server + one HTML file. No build step required.

## What you need

- Node.js 18 or newer
- An OpenAI API key — get one at https://platform.openai.com/api-keys
  - Must have access to `gpt-image-1` (image editing model)

## Run locally

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Then open .env and paste your OpenAI API key

# 3. Start the server
npm start
# → http://localhost:3000
```

## Deploy to Railway (free tier)

1. Push this folder to a GitHub repo
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add environment variable: `OPENAI_API_KEY=sk-...`
4. Deploy — Railway auto-detects Node.js and runs `npm start`

## Deploy to Render (free tier)

1. Push this folder to a GitHub repo
2. Go to https://render.com → New → Web Service
3. Connect your repo, set:
   - Build command: `npm install`
   - Start command: `npm start`
4. Add environment variable: `OPENAI_API_KEY=sk-...`
5. Deploy

## Deploy to Fly.io

```bash
npm install -g flyctl
fly launch
fly secrets set OPENAI_API_KEY=sk-...
fly deploy
```

## Deploy to any VPS (Ubuntu/Debian)

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install nodejs

# Clone/upload your files, then:
cd smile-right
npm install
echo "OPENAI_API_KEY=sk-..." > .env
npm start
```

Use nginx as a reverse proxy for production.

## File structure

```
smile-right/
├── server.js       ← Express server + OpenAI API calls
├── public/
│   └── index.html  ← Entire frontend (vanilla JS, no build step)
├── package.json
├── .env.example
└── README.md
```

## API endpoints

| Method | Path | Body |
|--------|------|------|
| POST | /api/enhance-photo | `{ imageBase64, mimeType, whitenLevel, fillGaps }` |
| POST | /api/enhance-video-frame | `{ frameBase64, mimeType, whitenLevel, fillGaps }` |
| GET | /api/healthz | — |

All responses: `{ resultBase64, mimeType }` or `{ error }`.

## Costs

Each photo enhancement = 1 OpenAI image edit call (~$0.04–$0.08 per image at standard pricing).
Video processing = 1 call per frame (2fps → ~20 calls per 10-second video).
Check current pricing at https://openai.com/pricing.
