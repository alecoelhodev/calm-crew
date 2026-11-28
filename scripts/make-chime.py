"""Writes the song-timer chime (two soft bell tones, CC0, generated) to apps/web/public/audio/chime.wav."""
import math, struct, wave
from pathlib import Path

RATE, SECONDS = 22050, 1.6
OUT = Path(__file__).resolve().parent.parent / 'apps/web/public/audio/chime.wav'

def bell(t, start, freq):
    if t < start:
        return 0.0
    s = t - start
    return math.exp(-s * 3) * (math.sin(2 * math.pi * freq * s) + 0.3 * math.sin(2 * math.pi * freq * 2.76 * s))

frames = bytearray()
for n in range(int(RATE * SECONDS)):
    t = n / RATE
    value = 0.22 * (bell(t, 0, 784.0) + bell(t, 0.35, 659.3))
    frames += struct.pack('<h', int(max(-1, min(1, value)) * 32767))
with wave.open(str(OUT), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes(bytes(frames))
