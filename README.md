# Samuel Poblete — Portfolio '23–26

Static portfolio site (HTML + CSS + JS, no build step) for video editing, motion graphics, 3D animation and film work.

## Deploy on Vercel
1. Go to vercel.com → **Add New… → Project** → import this GitHub repo.
2. Framework preset: **Other**. Leave build command and output directory empty.
3. Click **Deploy**. Every push to the selected branch redeploys automatically.

## Editing content
- All text and sections live in `index.html` (each section is marked with a `<!-- (NN) NAME -->` comment).
- Styles: `styles.css` · Animations / typing / counters: `script.js`.
- Self-hosted videos: `assets/video/*.mp4` with poster images in `assets/poster/*.jpg`.
- Vimeo videos (Showreel, El Filibusterismo, Documentary) are embedded by ID — swap the number in the `player.vimeo.com/video/<ID>` URL to change one.
  In Vimeo, set each video's privacy to **Anyone/Unlisted** and Embed to **Anywhere**, or viewers will see "Sign in to Vimeo".
- QR codes: `assets/img/qr-dev.svg` (coding portfolio) and `assets/img/qr-graphics.svg` (Behance graphics).

## Local preview
```
python3 -m http.server 8000
```
then open http://localhost:8000

## Live view counter
The pill next to the name in the top bar shows total site views, starting at **391** (previous Behance views).
It counts one view per visitor session and refreshes every 15 seconds.

It's powered by `api/views.js` (a Vercel function) and needs a free Upstash Redis database:
1. Vercel dashboard → your project → **Storage** → **Create Database** → **Upstash for Redis** (free plan).
2. Connect it to this project (all environments). Vercel adds `KV_REST_API_URL` / `KV_REST_API_TOKEN` automatically.
3. **Redeploy** (Deployments → ⋯ → Redeploy).

Until storage is connected, the counter just shows 391.
