"""Captions from cues.json. python3 srt.py out.srt"""
import json, os, sys
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cues.json')))
L = [('q', 0, 2.5, 'What if a data centre opened near you?'), ('map', 0, 1.7, 'This is a map of Malaysia.'), ('map', 1.9, 4, 'Pick your state, and one appears.'),
 ('johor', 0, .95, 'Take Johor.'), ('johor', 1.1, 4.4, 'At one hundred megawatts, it uses as much power'), ('johor', 4.4, 6.9, 'as a hundred and eighty thousand homes.'), ('johor', 7.05, 10.2, 'That is sixteen percent of all the homes in the state.'),
 ('water', 0, 3.9, 'And every day, more than one Olympic pool of tap water.'), ('worry', 0, 2.6, 'So people worry, and that is fair.'), ('worry', 2.9, 6.4, 'Johor no longer approves new sites that cool with tap water.'),
 ('design', 0, 1.5, 'But design matters.'), ('design', 1.65, 3.7, 'Cool the chips with liquid instead,'), ('design', 3.95, 6.4, 'and the tap water drops by ninety-seven percent.'),
 ('still', 0, 2, 'It still needs the power.'), ('still', 2.1, 5.4, 'And it only keeps one to two hundred permanent jobs.'),
 ('states', 0, 1.7, 'Every state gets its own.'), ('states', 1.9, 3.5, 'Twin towers for Selangor.'), ('states', 3.65, 5.4, 'A clock tower for Melaka.'), ('states', 5.55, 7.3, 'A longhouse for Sarawak.'), ('states', 7.5, 9, 'A mountain for Sabah.'),
 ('guide', 0, 3.1, 'This guide supports data centres that are built well.'), ('guide', 3.3, 4.7, "So don't just trust it."), ('guide', 5, 7.1, 'Tap your state, and check the numbers.')]
f = lambda s: '%02d:%02d:%02d,%03d' % (s // 3600, s // 60 % 60, s % 60, round(s % 1 * 1000))
T = [(C[k] + a, C[k] + b, x) for k, a, b, x in L]
assert all(p[1] <= n[0] for p, n in zip(T, T[1:])), 'captions overlap'
open(sys.argv[1], 'w').write('\n'.join(f'{i}\n{f(a)} --> {f(b)}\n{x}\n' for i, (a, b, x) in enumerate(T, 1)))
