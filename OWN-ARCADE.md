# Make your own arcade

Copy this repo and you have a working arcade with all of Mal Gordon's games in it. Then remove, swap or add machines. You need [Node](https://nodejs.org) 22 or later and a free [Cloudflare](https://www.cloudflare.com) account.

1. Fork this repo, download your fork and run `npm install`.
2. Fill in `my-arcade.json`. `my-arcade.example.json` shows every setting.
3. Run `npm run mine`. It builds your arcade and tells you if a game can't be shown.
4. Run `npm run dev` to look at it, then `npx wrangler deploy` to put it online.

Run `npm run mine` again after every change to `my-arcade.json`. To get a removed game's pictures back, run `git restore --source=<an earlier commit> public` first.

## Your arcade

| Setting | What it is |
| --- | --- |
| `name` | Your arcade's name. It goes up in neon on the wall |
| `address` | Where it will live, such as `https://arcade.example.com` |
| `by` | Your name |
| `source` | Where your copy's code is, such as your fork on GitHub. The licence asks you to share it |
| `tagline` | One or two sentences for the opening page |

## Mal's games

They are all in to begin with.

- To take some out, list them in `remove`: `["outbackrun", "striketris"]`. Use the name in the game's address, such as malcade.malgordon.com/**outbackrun**.
- To keep only a few, list those in `malcadeGames`.
- To take them all out, set `malcadeGames` to `[]`.

They load from Mal's own sites and can change or go offline. See [LICENSING.md](LICENSING.md) for what you may do with them.

## The donation machine

The old change machine on the back wall, and the Donate buttons, open Mal's A$5 donation page. They say "Support Mal Gordon, creator of Malcade", so your visitors know who they are paying. Leaving them in is a kind way to say thanks, but it's up to you.

- To take donations yourself, add your own link: `"donate": {"url": "https://...", "for": "Sam", "price": "$3"}`. The sign then says "Support Sam". `for` and `price` are optional.
- To remove the machine and its buttons, set `"donate": false`.

## Your games

Each game in `games` needs a `name` and a `url`. The rest is optional.

| Setting | What it is |
| --- | --- |
| `cabinet` | `upright`, `tall` (a tall phone-shaped screen), `car`, `plane` or `jet` |
| `about` | A sentence about the game, for the tour on the opening page |
| `category` | Where it goes in the menu |
| `colour`, `accent` | Cabinet colours, such as `#c8141c` |
| `picture` | A picture file for the cabinet, best at 1200 x 630 |
| `desktop` | `true` if it needs a keyboard and mouse |
| `open` | `"tab"` opens it in a new tab, for sites that can't load inside another site |
| `asks` | `"camera"` or `"microphone"`, if the game needs one |
| `slug` | Its address in your arcade, if you don't want the one made from its name |

There is room for 24 more machines beside all of Mal's, and each game you remove frees its space. A `car`, `plane` or `jet` needs the space of Outback Run, Handbrake Hero, Hornet Bay, Ran Air Wing, Project X-15 or Fly Kai Tak, so remove one of those first.

## What works, and what doesn't

- **Any web game that allows it** plays on its machine's screen, with the keyboard, mouse or touch. The stick and buttons on your cabinets are for show.
- **Some sites refuse to load inside another site.** `npm run mine` finds them. Use `"open": "tab"`, or change the setting if the site is yours: allow your arcade's address in `Content-Security-Policy: frame-ancestors`, and drop `X-Frame-Options`.
- **Working controls**, as on Mal's machines, take code for each game. The README's "Working machines" section explains how those are made.
