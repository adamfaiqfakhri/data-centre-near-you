# Narration

Voice: ElevenLabs "Sarah" (Eleven v4, one take, `voice-take1.mp3`). `voice.py` cuts the take into lines and starts each at the time named in brackets in `cues.json`.

1. [q] What if a data centre opened near you?
2. [map] This is a map of Malaysia. Pick your state, and one appears.
3. [johor] Take Johor. At one hundred megawatts, [homes] it uses as much power as a hundred and eighty thousand homes. That is sixteen percent of all the homes in the state.
4. [water] And every day, more than one Olympic pool of tap water.
5. [worry] So people worry, and that is fair. Johor no longer approves new sites that cool with tap water.
6. [design] But design matters. [liquid] Cool the chips with liquid instead, and the tap water drops by ninety-seven percent.
7. [still] It still needs the power. [jobs] And it only keeps one to two hundred permanent jobs.
8. [states] Every state gets its own. [selangor] Twin towers for Selangor. [melaka] A clock tower for Melaka. [sarawak] A longhouse for Sarawak. [sabah] A mountain for Sabah.
9. [guide] This guide supports data centres that are built well. So don't just trust it. [tap] Tap your state, and check the numbers.

# Where each claim comes from

All figures are for 100 MW of computers, 70% busy, and come from `../src/model.js`, the same code as the page.

| Line | Figure | Basis |
|---|---|---|
| 3 | 180,000 homes, 16% | Estimate. 1.30 power overhead, 370 kWh a home a month, 1,130,600 homes in Johor (DOSM, 2024) |
| 4 | 2.9 million litres, 1.2 pools | Estimate. 1.75 litres per computer kWh, a pool of 2.5 million litres |
| 5 | Johor's stop on tap water cooling | Published, linked under "Which worries are fair?" and in the sources on the page |
| 6 | 97% less | Estimate. 0.05 against 1.75 litres per computer kWh |
| 7 | 160,000 homes, 100 to 200 jobs | Estimate, and the government (MITI) estimate. AMRO says most sites keep only 30 to 50 |

# Music

Made with Eleven Music. Instrumental, 68 seconds, about 100 beats a minute: a near-silent opening, a hit at 3 s, a lift to the map, tension at 28 s, release at 35 s, the big moment at 50 to 58 s, a warm close. No vocals.
