"""Cuts the ElevenLabs take into lines and places each one at its cue. python3 voice.py voice-take1.mp3 out.wav"""
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
R = 48000
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cues.json')))
# where each line starts and stops in the take, in seconds
LINES = {'q': (0, 2.75), 'map': (2.95, 6.98), 'johor': (7.05, 17.38), 'water': (17.42, 21.5), 'worry': (21.58, 28.05), 'design': (28.12, 34.6), 'still': (34.7, 40.2), 'states': (40.27, 49.4), 'guide': (49.5, 56.68)}
a = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
out = np.zeros(int(C['end'] * R), np.float32); last = 0
for k, (s, e) in LINES.items():
    x = a[int(s * R):int(e * R)].copy(); f = int(.02 * R); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(C[k] * R); assert i >= last, f'{k} starts before the line before it ends'
    out[i:i + len(x)] += x; last = i + len(x)
assert last <= len(out), 'the film ends before the voice'
wavfile.write(sys.argv[2], R, (out / abs(out).max() * 30000).astype(np.int16)); print('voice ends', round(last / R, 2))
