# Malcade

A 3D arcade you can walk around, with a cabinet for each of Mal Gordon's browser games. Lives at https://malcade.malgordon.com.

- `arcade/`: the arcade. `games.js` lists the 25 games, `cabinets.js` builds each cabinet, `room.js` the room, `main.js` the walking and playing.
  `npm run build` bundles it into `public/arcade` (commit the result, the deploy doesn't build). Set `ART_DIR` to a folder of 1200x630 game pictures to redraw `public/art` too. `npm run check` walks the built arcade in Chrome.
- `public/`: the site.
- `src/worker.js`: Cloudflare Worker. Serves the site with security headers and adds Google Analytics when `GA_ID` is set.
- `graybox/`: the walkable gray box used to agree the layout. `npm run graybox` checks that every machine can be reached.
- `design/`: the Sticky Carpet room. `npm run render` draws the share image and the home page picture.

## Deploy

1. Cloudflare dashboard > Workers & Pages > Create > import this repository, with the project name `malcade`. Every push to `main` then deploys (`npx wrangler deploy`), and `wrangler.toml` creates the subdomain.
2. On the Worker: Settings > Variables and secrets, add `GA_ID` as a secret.
