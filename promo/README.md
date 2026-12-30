# Promo videos

Makes the two launch videos, 1920x1080 and 1080x1920, about 22 seconds each. Nothing here is served or deployed. The finished videos are in the project's files, not in this repo.

The room is filmed frame by frame in headless Chrome with a stepped clock. The Outback Run, Jingle Flip and Ran Air Wing shots are the real games played by a script through the cabinet's controls. Other screens show the demo loops.

The music is the Shape Rush anthem from 41.555 s, 132 BPM, so the drop lands 2.4 s in. Every cut falls on a beat or half beat, and the zoom punches follow the kicks in Shape Rush's `lightmap.json`. The timeline is `CUT` at the top of `edit.py`.

The scripts expect to sit in `/tmp/film`, with this repo at `/home/user/malcade` and the outbackrun, jingleflip, ranairwing and shaperush repos in `/home/user/ragnahhhhrock`:

1. `node build.mjs` bundles the arcade with a camera hook.
2. Split each `public/attract/<slug>.mp4` into `loops/<slug>/%03d.jpg` at 15 a second, and unpack three 0.128.0 into `three/`.
3. `sh all.sh` films every shot in `shots.mjs` (about 25 minutes).
4. `node caps.mjs` draws the captions.
5. `python3 edit.py wide` and `python3 edit.py tall` cut the shots together with effects and music. Add frame numbers to get stills instead.

Thumbnails for LinkedIn, YouTube and YouTube Shorts: film the stills with `film.mjs tall t1`, `wide t1` and `wide t4`, then run `node thumbs.mjs <folder>`.

Small portrait file (about 8 MB): `ffmpeg -i malcade-promo-tall.mp4 -c:v libx264 -preset veryslow -crf 31 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart small.mp4`.
