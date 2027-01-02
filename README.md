# Malcade

A 3D arcade you can walk around, with a cabinet for each of Mal Gordon's browser games. Lives at https://malcade.malgordon.com.

**Want your own?** [Make your own arcade](OWN-ARCADE.md) from this repo, with Mal's games, yours or both. The code is open source under the CPAL 1.0, which asks you to show the Mal Gordon badge. The games, artwork and music are not: see [LICENSING.md](LICENSING.md).

**Like it?** [Buy Mal a coffee](https://buy.stripe.com/fZu00b521d4p4gU0UcaAw05) (A$5, through Stripe).

- `my-arcade.json`: empty here. A copy fills it in, and `arcade/own.js` and `arcade/mine.mjs` (`npm run mine`) build that copy.
- `arcade/`: the arcade. `games.js` lists the 32 games, `cabinets.js` builds each cabinet, `room.js` the room, `main.js` the walking and playing.
  `npm run build` bundles it into `public/arcade` (commit the result, the deploy doesn't build). Set `ART_DIR` to a folder of 1200x630 game pictures to redraw `public/art` too. `npm run check` walks the built arcade in Chrome.
- `public/`: the site.
- `src/worker.js`: Cloudflare Worker. Serves the site with security headers and adds Google Analytics when `GA_ID` is set.
- `graybox/`: the walkable gray box used to agree the layout. `npm run graybox` checks that every machine can be reached.
- `design/`: the Sticky Carpet room. `npm run render` draws the share image and the home page picture.

## Deploy

1. Cloudflare dashboard > Workers & Pages > Create > import this repository, with the project name `malcade`. Every push to `main` then deploys (`npx wrangler deploy`), and `wrangler.toml` creates the subdomain.
2. On the Worker: Settings > Variables and secrets, add `GA_ID` as a secret.

## Working machines

Every machine keeps only the controls its game can't be played without. Before adding a button, see if the game or the cabinet can do it by itself (Outback Run changes gear on its own). Keys a machine has no control for still reach the game, except P: arcade machines have no pause, so `src/play.js` hides the games' pause buttons too. There are no buttons for the CRT look or the cabinet movement either. Both are always on, and cabinets hold still for people whose device asks for reduced motion.

Every game runs on its cabinet's own screen, and the cabinet's controls play it. On a phone, the desktop-only games still open their own site after a warning.

The three drawing games (Shape Rush, Shape Recall, Doodle Duel) share one cabinet, `easel` in `cabinets.js`. `arcade/tablet.js` is its tablet: strokes drawn on it are passed to the game's canvas, and it turns into a keyboard when Doodle Duel wants a guess. `node arcade/check-draw.mjs <slug> [phone]` plays them.

Tabla Hero's drum head is `arcade/drum.js`. Kickflip City's board is a `deck` control in `machine.js`. Tilt Rally is steered through the game's own tilt steering. `node arcade/check-hands.mjs <slug> [phone]` plays these three.

Vehicle games mix four kinds of cabinet, all in `cabinets.js`: `plane` (a sit-in cockpit shaped after the 1987 deluxe motion cabinets: Ran Air Wing, Hornet Bay), `jet` (a small aircraft you sit in: Fly Kai Tak, Project X-15), `racer` (a moving car shaped after the 1986 deluxe cabinets: Outback Run, Handbrake Hero) and `up` with `w:1` (fixed stand-up machines with no motion: Tilt Rally with a wheel, Kestrel Strike with an 8-way stick). Each game sets its own colours and extras. `node arcade/check-look.mjs <slug>` takes pictures of a machine from all round.

Hornet Bay's machine runs Hornet Bay Arcade, a five stage shooter made for the cabinet. Its source is `cab/hornetbay`, `npm run build` bundles it into `public/cab/hornetbay`, and it is served at `/g/hornetbay-arcade/`. The controls are only a stick, with a red gun button and a yellow missile button on it (holding either with the mouse also moves the stick), and a throttle with one job: full power outruns a missile that comes from behind. Otherwise speed looks after itself. The engine is in `cab/shooter`, so another shooter needs only its own `config.js`, `stages.js` and `models.json`. Its sounds and music come from hornetbay.com, which is still the flight simulator and is not changed. `cab/hornetbay/bake.mjs` made its aircraft (`src/models.json`) from the simulator's. Set `HORNET` to `'sim'` in `games.js` to put the simulator back on the machine, then rebuild and record its demo loop and share picture again. Fly Kai Tak's machine runs Fly Kai Tak Arcade the same way: five landings on Runway 13 with a yoke and a throttle, in `cab/flykaitak`. It has its own `src/main.js` and borrows the shared graphics and sound. The city, aircraft and radio calls come from flykaitak.com (`cab/flykaitak/bake`), and `KAITAK` in `games.js` brings the simulator back. Ran Air Wing's machine runs RAN Air Wing Arcade (`cab/ranairwing`): 13 short missions from the simulator, listed in `src/missions.js`, from a training flight to a ship strike. Its yellow button fires whatever the mission carries, and its throttle springs back to cruise. `RAN` brings that simulator back. Crossfader Hero's machine runs Crossfader Hero Arcade (`cab/crossfaderhero`), a one-stage game that also plays on phones. `DECKS` in `games.js` brings the DJ simulator back. Two records to tap and scratch and a crossfader that follows a line, nothing else. `src/stage.js` is the stage (its two deck tracks, tempo and what to play), `src/rules.js` the scoring, and `music.mjs` made the stand-in music. To use real music, replace `files/deck-a.mp3` and `files/deck-b.mp3` with two parts of one track, set the tempo and where its first beat is, and `test/crossfader.test.js` checks that the stage can still be played. None of these games can be paused, like a real machine. All three are mobile first as well: on a touch screen their cabinets are built with a panel for each thumb (`thumbs` in `cabinets.js`, `PHONE` in `machine.js`), side by side under the screen with the phone upright and either side of it with the phone on its side. Steering works from anywhere on the left half, a thumb on the right gets the nearest button, and a tap on the screen starts the game. The arcade adds `#phone` to the game's address, which makes its lettering bigger and its picture lighter to draw (`cab/shooter/phone.js`). `node arcade/check-thumbs.mjs <slug> [up|side]` plays them with two thumbs. Another game made for a cabinet goes in its own folder in `cab/`, with a line in `HERE` in `src/play.js` and a `run` in `machine.js`.

Sugar Brick Road sits in `mouth`, a giant open mouth with the screen in its throat. Its Camera button starts the game's own face control: turn your head to steer, open your mouth to chomp. Press it again to go back to the stick. Sugar Brick Road, Kestrel Strike, Kickflip City, Tilt Rally, Bellhop, Moonpaw, Sketchbound, Type Rush, Pumpkin Smash, Bauble Smash and Find Barry run in their mobile layouts on tall screens. Find Barry has two machines, picked by `BARRY` in `arcade/games.js`: `trackball` (in use) has a trackball that scrolls the scene under a sight, buttons to zoom and a Select button; `touch` is one giant touch screen with no other controls, where the mouse and every finger go straight to the game.

Lights: machines listed in `MARQUEE` (`cabinets.js`) have bulbs chasing round their name board. While you play, Start flashes until you press it, every lit button flares when pressed, and the brake lights on the three car machines follow the brake (`lights` in `machine.js`). `node arcade/check-lights.mjs <slug>` checks them.

Bauble Smash and Pumpkin Smash have a sloping bed to hit (`smasher` in `cabinets.js`). `arcade/smash.js` reads what the game has out and puts the same things on the bed, in the same places, as solid objects. A blow from the hammer on one smashes that one in the game. `node arcade/check-smash.mjs <slug> [phone]` plays them.

The menu on the opening screen is `arcade/menu.mjs`: parent categories, child categories and the games in each. `npm run build` writes it into `index.html` and cuts the pictures in `public/thumb`. `node arcade/check-menu.mjs` goes through it.

StrikeTris is played with a gun on rails (`gun` in `machine.js`). Where it stands on them is which way you walk and how fast (W A S D, a gamepad's left stick, or the mouse with the right button held), and turning it aims. Set `GUN` to `'stick'` in `games.js` for the joystick and fixed gun it had before. `node arcade/check-gun.mjs` plays it.

Every control has a label that stays up while you play. `node arcade/check-labels.mjs desk|phone <port> <slugs>` reports labels that overlap or leave the screen.

Every game has its own address, `malcade.malgordon.com/<slug>`, with its own title and share picture (`public/share`, made by `node arcade/share.mjs <port> <slugs>`). It opens the arcade at that machine. The older `/#<slug>` links still work.

- `src/play.js` serves the games read-only under `/g/<slug>/`, so the cabinet can reach their controls. The games' own sites are not changed, and scores and visit counts are not sent. A game's text hook must match its live page: if a game changes, check its machine again.
- `arcade/machine.js` has each machine's controls, seat position, CRT glass and hydraulics. `public/bridge.js` runs inside the game.
- `arcade/floor.js` runs the idle machines: demo loops on the nearest screens, blinking lamps, and sound that grows as you walk closer (the Background sound button turns it off, also while playing, and the choice is remembered). On a touch screen the room is silent while you play, because a phone may stop the game's sound when anything else plays, and `public/bridge.js` starts a game's sound again if the phone stopped it. The loops are `public/attract/<slug>.mp4` and `.mp3`. A machine without them shows its artwork and stays quiet.
- `arcade/attract.mjs video|sound <port> <slug>` records a loop from a local copy of the game (`GAMES=<folder of repos>`, `BUILT=<folder of built games>`).
- `arcade/check-machines.mjs <slug> [phone]` plays a machine in headless Chrome. `CONTROLS=1` works every control and lists what the game received. `arcade/check-floor.mjs` walks the room.

## New games

Every game added to the arcade wears a "New game" tag for 30 days: a lit sign hanging over its machine, and a label in the menu, on the opening tour and in the prompt when you walk up. To tag a game, give it its date in `ADDED` in `arcade/games.js` (`NEW_DAYS` is how long it lasts). The tag goes away by itself, with no new build. A test fails if a game is added without a date. `arcade/new.js` is the sign.

Freo Hunt runs on `freohunt` in `cabinets.js`, a life-size coin-operated tower viewer with its screen built in. The one screen (`lens`) shows through two holes in the head: its two round lenses, and a plate under them with the title, clue, clock and score (`eyes` in the shader in `machine.js`, `body.eyes` and `say` in `src/play.js`). The demo plays in the same place. Hold it anywhere, lenses too, and its head turns and tips on its `pivot` while the view follows (`swing`). The wheel zooms (a `dial` control). Tag it checks whatever is in the ring, turns the view by itself when a building is in the way, and moves on to the next search. It always opens in the game's lowest detail, which loads fastest.

## The gamers

About 100 people fill the room on a computer and 60 on a phone. `arcade/people.js` decides who plays, who watches and who wanders (`PLAN` is the list of machines with a player and the size of each crowd). Spots are worked out from the floor plan, so moving or adding a machine needs no change here.

- `arcade/bots.js` plays the machines. It works the same controls a visitor does, so sticks tilt, buttons light, wheels turn, hammers hit and cabinets ride their rams, and the player's hands and feet follow. `HOW` says what each hand does. A new machine with working controls needs a line there, and one in `PLAN`, to get a player.
- `arcade/body.js` models and poses a person, `arcade/cast.js` gives each one a look. Everybody is one mesh, so the whole crowd costs one draw call.
- Walk up to a machine and its player steps aside. They take it back a little after you leave. People in your way move, and anyone right in front of the camera melts away.
- For people who ask for reduced motion the crowd stands still. A computer that can't keep up gets fewer watchers.
- `node arcade/check-people.mjs` checks that nobody stands in a machine or on a visitor's spot, that handing over works, and saves pictures of each player.

## The tour behind the home screen

`arcade/tour.js` changes the view behind the home screen every 10 seconds: one flight through the room, then slow orbits of two machines. The card shows the machine's thumbnail, what the game is and its controls (`ABOUT`), and opens that machine. It stops when somebody walks in, can be paused, and holds each view still for people who ask for reduced motion. After moving machines or walls, run `node arcade/check-tour.mjs` to see that every flight and orbit is still clear.

## The change machine

`arcade/change.js` is the old note changer on the back wall. The Donate buttons on the home screen and in the arcade walk you to it; the lit button on it, and the one beside it, open the Stripe donation page in a new tab. `MALS` at the top of the file holds the link and the price; the same link is in `public/index.html` for browsers that can't show the arcade. Copies of the arcade have the machine too, labelled "Support Mal Gordon, creator of Malcade". Their owners can use their own link or remove it (see [OWN-ARCADE.md](OWN-ARCADE.md)). It is not one of the games, so nothing in `games.js` refers to it.
