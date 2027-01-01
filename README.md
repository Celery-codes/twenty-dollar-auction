# Twenty dollar auction

Runs on Cloudflare's free Workers plan. You need Node 22.19 or newer and a free Cloudflare account.

## Put it online

    npm install
    npx wrangler login
    npx wrangler deploy

The first deploy may ask you to pick a workers.dev name. When it finishes it prints the link to share.
Run the last command again after any change.

## Where things are

- `public/more.js`: the easiest place to add categories and upgrades. Add lines at the end of a list, since saved games remember upgrades by position
- `public/art.js`: the ten original categories, with hand-drawn pictures
- `src/prompts.js`: how the AI prompts are written, plus the wording for the ten original categories
- `public/game.js`: rules and screens
- `src/worker.js`: rooms, AI pictures, daily limits

## Free limits

- Workers AI gives 10,000 neurons a day, reset at 00:00 UTC. A finished creation costs about 104, a lot photo about 58.
- Lot photos are painted once and kept. Creations are kept for 30 days.
- `PER_PERSON` in `src/worker.js` caps new pictures per internet connection per day.
- When pictures run out, the game shows the drawings instead. The free plan does not charge you for going over.

## Test without using AI credits

    npm run test:local
