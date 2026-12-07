"""Generate an original instrumental score without samples or external music."""
import math
import struct
import sys
import wave

RATE = 32000
DURATION = 38
BEAT = 60 / 100
TAU = math.tau
SCENES = (0, 4.5, 10.4, 15.15, 20.4, 25.05, 30.8)
CHORDS = ((45, 52, 60, 64), (41, 48, 55, 60), (48, 55, 59, 64), (43, 50, 57, 62))
sine = math.sin
decay = math.exp

def hz(note):
    return 440 * 2 ** ((note - 69) / 12)

chords = [tuple(hz(note) for note in chord) for chord in CHORDS]
melody = [tuple(hz(chord[i] + 12) for i in (2, 3, 1, 3, 2, 1, 3, 2)) for chord in CHORDS]
samples = bytearray()

for index in range(RATE * DURATION):
    t = index / RATE
    bar = int(t / (4 * BEAT))
    section = bar % len(chords)
    tone = chords[section]
    beat = t % BEAT
    bar_time = t % (4 * BEAT)
    eighth = t % (BEAT / 2)
    beat_index = int(t / BEAT)
    chord_edge = min(1, bar_time * 17, (4 * BEAT - bar_time) * 7)
    breathing = 0.76 + 0.24 * sine(t * 0.8)
    pad = sum(sine(TAU * f * t) + 0.19 * sine(TAU * f * 2.002 * t) for f in tone[1:]) * 0.022 * chord_edge * breathing
    bass = 0.13 * sine(TAU * tone[0] * t) * decay(-beat * 3.7) * min(1, beat * 110) * chord_edge
    kick = 0.29 * sine(TAU * (48 * beat + 2.5 * (1 - decay(-beat * 28)))) * decay(-beat * 24) if beat_index % 2 == 0 else 0
    bell = sine(TAU * melody[section][int(bar_time / (BEAT / 2))] * t) * decay(-eighth * 12) * min(1, eighth * 130) * 0.065
    hat = (sine(t * 66050) * sine(t * 31901) + sine(t * 47671)) * decay(-eighth * 75) * min(1, eighth * 280) * 0.025
    swell = 0
    for start in SCENES:
        offset = t - start
        if -0.45 <= offset <= 0.75:
            rise = max(0, 1 - abs(offset) * 1.6)
            swell = sine(TAU * (46 + 22 * max(0, offset)) * offset) * 0.11 * rise**3
    fade = min(1, t * 7, (DURATION - t) * 1.65)
    center = pad + bass + kick + hat + swell
    width = 0.57 + 0.28 * sine(t * 0.93)
    peak = 32767 * fade
    samples.extend(struct.pack("<hh", int(peak * (center + bell * width)), int(peak * (center + bell * (1.2 - width)))))

with wave.open(sys.argv[1], "wb") as output:
    output.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
    output.writeframes(samples)
