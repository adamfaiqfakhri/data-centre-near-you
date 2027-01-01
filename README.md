# Data centre near you

[![3D map with a 100 MW data centre in Johor](media/screenshot.jpg)](media/launch-video.mp4)

**[Open the live site](https://adamfaiqfakhri.github.io/data-centre-near-you/)** · [Watch the launch video](media/launch-video.mp4) (voice: elevenlabs.io)

A 3D map of Malaysia for the public. Tap a state, drag the size slider and see what a data centre there would use and bring, then open the details for the full costs, benefits, rules and sources. It openly supports well-built data centres and shows the downsides.

Open `index.html` in a browser. There is nothing to install, and your copy makes no network requests. The live site counts visits with [GoatCounter](https://www.goatcounter.com/help/privacy), without cookies. It never sends what people pick.

- `src/` holds the parts. `node build.mjs` joins them into `index.html`.
- `node test.mjs` checks the calculations.

## The model (`src/model.js`)
- Electricity (MWh a year) = computer MW x how busy x PUE x 8,760
- Water (m3 a day) = computer MW x how busy x 24 x WUE
- Tap water = water x (1 - recycled share)
- Carbon (t) = MWh x grid carbon x (1 - renewable share)

| Cooling | PUE (total power / computer power) | WUE (litres / computer kWh) |
|---|---|---|
| Cooling towers | 1.30 | 1.75 |
| Air-cooled chillers | 1.48 | 0.05 |
| Liquid to the chip | 1.18 | 0.05 |

Cooling figures are fixed yearly averages. A fuller model would vary them with weather and load. Sources for every input are listed on the page.

## Companies and drawings
`src/companies.js` lists the companies reported in each state, with a source for each, checked on 26 December 2026. `src/looks.js` draws a different building for each state. The drawings are not real sites.

## The launch video (`video/`)
Made from the same map, buildings and numbers as the page. Needs Node, Playwright with Chromium, ffmpeg, and Python with numpy and scipy.

1. `video/script.md` has the narration and `video/cues.json` has the time of each line in seconds. A new recording means new times there, and everything on screen follows.
2. `node video/render.mjs film frames/` draws every frame. `node video/render.mjs stills 5,20 out/` draws single ones to check.
3. `python3 video/sfx.py sfx.wav` makes the sound effects.
4. `python3 video/voice.py video/voice-take1.mp3 voice.wav` places each spoken line at its time, and `python3 video/srt.py captions.srt` writes the captions.
5. `video/mix.sh frames/ sfx.wav out.mp4 voice.wav video/music.mp3` joins the pictures, voice, music and effects.

## Licence
[MIT](LICENSE) © 2026 Adam Faiq ([@adamfaiqfakhri](https://github.com/adamfaiqfakhri)), except the narration and music described below. Notices for three.js and the Archivo typeface are in `third-party-licences.txt`.

## Credits
Voice: "Sarah" by ElevenLabs (elevenlabs.io). Music: Eleven Music. Both (`video/voice-take1.mp3`, `video/music.mp3` and the finished video) were made on the free plan, so the video is for non-commercial use only, and its public title must include "elevenlabs.io".

State shapes: Department of Statistics Malaysia, simplified. three.js r160, MIT License. Archivo typeface, SIL Open Font License 1.1.
