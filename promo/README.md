# Promo videos

Makes the two 20 second launch videos, 1920x1080 and 1080x1920. Nothing here is served or deployed. The finished videos are in the project's files, not in this repo.

The room is filmed frame by frame in headless Chrome with a stepped clock. The Outback Run, Jingle Flip and Ran Air Wing shots are the real games played by a script through the cabinet's controls. Other screens show the demo loops. The music is made in `music.py`.

The scripts expect to sit in `/tmp/film`, with this repo at `/home/user/malcade` and the three game repos in `/home/user/ragnahhhhrock`:

1. `node build.mjs` bundles the arcade with a camera hook.
2. Split each `public/attract/<slug>.mp4` into `loops/<slug>/%03d.jpg` at 15 a second, and unpack three 0.128.0 into `three/`.
3. `sh all.sh` films every shot in `shots.mjs` (about 15 minutes).
4. `node caps.mjs` draws the captions, `python3 music.py music.wav` makes the sound, and `bash edit.sh wide` or `bash edit.sh tall` puts it together.
