"""Writes the placeholder library tracks (generated tones, CC0) until real content arrives (specs/03-content.md)."""
import json, math, struct, sys, wave
from pathlib import Path

RATE, SECONDS = 16000, 20
ROOT = Path(__file__).resolve().parent.parent / 'apps/web'
TRACKS = [
    # id, title, bpm, energy, base note (Hz)
    ('placeholder-energia', 'Tambores (prueba)', 120, 5, 220.0),
    ('placeholder-tranquilo', 'Paseo (prueba)', 90, 3, 196.0),
    ('placeholder-calma', 'Nubes (prueba)', 64, 1, 174.6),
]

def render(bpm, energy, base):
    beat = 60 / bpm
    out = bytearray()
    for n in range(RATE * SECONDS):
        t = n / RATE
        pad = 0.18 * math.sin(2 * math.pi * base * t) + 0.08 * math.sin(2 * math.pi * base * 1.5 * t)
        since = t % beat
        pulse = (0.15 + 0.05 * energy) * math.exp(-since * 30) * math.sin(2 * math.pi * 90 * since)
        fade = min(1, t / 1.5, (SECONDS - t) / 1.5)
        out += struct.pack('<h', int(max(-1, min(1, (pad + pulse) * fade)) * 32767))
    return bytes(out)

manifest = []
for track_id, title, bpm, energy, base in TRACKS:
    file = f'{track_id}.wav'
    with wave.open(str(ROOT / 'public/audio/library' / file), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(render(bpm, energy, base))
    manifest.append({'id': track_id, 'file': file, 'title': title, 'bpm': bpm, 'energy': energy,
                     'durationSec': SECONDS, 'license': 'CC0 1.0: generated placeholder tone, CalmCrew'})
(ROOT / 'src/content/library-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
print(f'wrote {len(manifest)} tracks', file=sys.stderr)
