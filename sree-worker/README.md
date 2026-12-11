# SREE AI — secure backend setup

The Reading Room is a static GitHub Pages site. Never put the Gemini API key in HTML, JavaScript, or this repository.

## Deploy the Cloudflare Worker

1. Create/sign in to Cloudflare.
2. Install Node.js and Wrangler: `npm install -g wrangler`.
3. Open this folder in a terminal and run `wrangler login`.
4. Run `wrangler deploy`.
5. Add your Gemini key as a Worker secret:

```bash
wrangler secret put GEMINI_API_KEY
```

Paste the key only into Wrangler's secure prompt. Get the key from Google AI Studio.

## Connect the website

Cloudflare will provide a URL such as `https://sree-reading-room-api.<your-subdomain>.workers.dev`. Edit `assets/sree-config.js` and replace the placeholder with that URL plus `/api/chat`, then commit the change. The Gemini key never reaches the browser.

## Test

Open `https://YOUR-WORKER-URL/health`. It should report `ok: true` and `configured: true` after the secret is added. Then open the Reading Room and test text and voice.

Microphone access requires HTTPS and permission. Speech recognition and available female voices vary by browser, operating system and installed voices.

## Security

- CORS is restricted to the Reading Room GitHub Pages origin.
- Request and message sizes are capped.
- The Gemini key is read only from the Worker secret environment.
- Never commit API keys or `.env` files.
- Before wide public use, add Cloudflare Turnstile and a durable rate limiter to manage abuse and costs.
