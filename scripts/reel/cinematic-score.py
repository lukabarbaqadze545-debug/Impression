"""Original sample-free cinematic breakbeat, arranged against the growth reel cuts."""

from array import array
from math import exp, sin, sqrt, tanh, tau
from random import Random
from sys import argv
import wave

RATE = 48000
DURATION = 36
BEAT = 60 / 128
LENGTH = RATE * DURATION
LEFT = array("f", [0.0]) * LENGTH
RIGHT = array("f", [0.0]) * LENGTH
RANDOM = Random(302)
CHORDS = {
    "Dm": (38, (57, 60, 64, 65)),
    "Bb": (34, (53, 57, 60, 62)),
    "F": (41, (55, 57, 60, 64)),
    "C": (36, (55, 59, 62, 64)),
}
MOVES = [
    (0, "Dm"), (3, "Dm"), (6.75, "Bb"), (10, "Dm"), (12.9, "Bb"),
    (16.1, "F"), (19.1, "C"), (22, "Dm"), (25.75, "Bb"),
    (27.625, "C"), (30, "Dm"), (33.75, "F"), (36, None),
]


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def add(sound, start, gain=1.0, pan=0.0):
    first = round(start * RATE)
    left_gain, right_gain = gain * sqrt(1 - pan), gain * sqrt(1 + pan)
    for j in range(max(0, -first), min(len(sound), LENGTH - first)):
        value = sound[j]
        LEFT[first + j] += value * left_gain
        RIGHT[first + j] += value * right_gain


def kick():
    sound = array("f")
    for i in range(round(.27 * RATE)):
        t = i / RATE
        phase = tau * (47 * t + 2.04 * (1 - exp(-t * 45)))
        body = tanh(1.55 * sin(phase)) * exp(-t * 13)
        click = (RANDOM.random() * 2 - 1) * .19 * exp(-t * 540)
        sound.append((body + click) * min(1, t * 1000))
    return sound


def snare():
    sound = array("f")
    smoother = 0.0
    for i in range(round(.29 * RATE)):
        t = i / RATE
        white = RANDOM.random() * 2 - 1
        smoother += .43 * (white - smoother)
        rattle = (white * .34 + smoother * .48) * exp(-t * 23)
        wood = (sin(tau * 178 * t) + .30 * sin(tau * 331 * t)) * .32 * exp(-t * 37)
        sound.append((rattle + wood) * min(1, t * 1200))
    return sound


def hat(length):
    sound = array("f")
    last, bronze = 0.0, 0.0
    for i in range(round(length * RATE)):
        t = i / RATE
        white = RANDOM.random() * 2 - 1
        high = white - last
        last = white
        bronze += .61 * (high - bronze)
        sound.append(bronze * exp(-3.6 * t / length) * min(1, t * 2100))
    return sound


def pad(midi, length, phase_offset):
    sound = array("f")
    frequency = hz(midi)
    for i in range(round(length * RATE)):
        t = i / RATE
        envelope = min(1, t * 3.4, max(0, (length - t) * 2.3))
        phase = tau * frequency * t + phase_offset
        chorus = sin(phase + 0.24 * sin(tau * (.38 * t + phase_offset)))
        warm = chorus + .3 * sin(phase * 2) + .095 * sin(phase * 3)
        swell = .80 + .20 * sin(tau * (.29 * t + phase_offset))
        sound.append(.71 * warm * envelope * swell)
    return sound


def note(midi, length):
    sound = array("f")
    frequency = hz(midi)
    for i in range(round(length * RATE)):
        t = i / RATE
        phase = tau * frequency * t
        envelope = min(1, t * 82, max(0, (length - t) * 9))
        sub = sin(phase) + .22 * sin(phase * 2) + .09 * sin(phase * 3)
        sound.append(tanh(sub * 1.28) * envelope * exp(-t * 1.8))
    return sound


def keys(midi):
    sound = array("f")
    frequency = hz(midi)
    for i in range(round(.54 * RATE)):
        t = i / RATE
        phase = tau * frequency * t
        detune = sin(phase * 1.0031) * .30
        overtone = sin(phase * 2.01) * .42 * exp(-t * 10)
        strike = sin(phase * 3.98) * .16 * exp(-t * 50)
        sound.append((sin(phase) + detune + overtone + strike) * min(1, t * 340) * exp(-t * 8.6))
    return sound


def sweep(rise):
    duration = .84 if rise else .57
    sound = array("f")
    smooth = 0.0
    for i in range(round(duration * RATE)):
        t = i / RATE
        x = t / duration
        white = RANDOM.random() * 2 - 1
        smooth += (.05 + .3 * x) * (white - smooth)
        envelope = x**2 if rise else exp(-x * 4) * min(1, x * 24)
        bass = 0 if rise else sin(tau * (42 * t + 1.6 * (1 - exp(-t * 27))))
        sound.append((.7 * smooth + .45 * bass) * envelope)
    return sound


kick_hit = kick()
snare_hit = snare()
closed_hat, open_hat = hat(.064), hat(.19)
up, down = sweep(True), sweep(False)

for i, (start, harmony) in enumerate(MOVES[:-1]):
    end = MOVES[i + 1][0]
    root, chord = CHORDS[harmony]
    for voice, midi in enumerate(chord):
        pan = (-.56, .48, -.26, .59)[voice]
        texture = pad(midi, end - start + .24, .29 * voice)
        add(texture, start - .12, (.022, .029, .024, .023)[voice], pan)

    # Keep the problem section almost dry and bring the full groove in at the reveal.
    strength = .70 if 3 <= start < 10 else 1
    if start == 30:
        strength = .88
    beat_grid = 10 if 10 <= start < 22 else 22 if 22 <= start < 30 else start
    step = BEAT / 4
    first_step = max(0, round((start - beat_grid) / step))
    for tick in range(first_step, round((end - beat_grid) / step)):
        t = beat_grid + tick * step
        if t < start or t >= end or 9.51 < t < 10 or t > 35.23:
            continue
        position = tick % 16
        pace = tick // 16
        pattern = (0, 5, 8, 11, 14) if pace % 2 else (0, 3, 7, 8, 14)
        if position in pattern and (strength >= .8 or position in (0, 7, 8)):
            add(kick_hit, t, .61 * strength)
        if position in (4, 12):
            add(snare_hit, t + .009, .28 * strength)
        if position in (2, 6, 10, 13, 15):
            open_hit = position == 10 and strength >= .8
            accent = .17 if open_hit else .089 if position in (2, 10) else .044
            add(open_hat if open_hit else closed_hat, t + .005, accent * strength, -.26 if tick % 3 else .32)
        if position in (0, 6, 8, 13):
            add(note(root + (12 if position == 13 else 0), step * (3 if position == 8 else 4)), t, .34 * strength)
        if position in (0, 7, 11) and (strength >= .8 or position == 0):
            voice = (pace + (position == 7) + 2 * (position == 11)) % 4
            strike = keys(chord[voice] + (12 if position == 11 else 0))
            pan = -.40 if tick % 2 == 0 else .35
            add(strike, t + .012, .097 * strength, pan)
            add(strike, t + BEAT * .75, .023 * strength, -pan)
            add(strike, t + BEAT * 1.5, .012 * strength, pan)

for time, impact in [(0, .31), (3, .28), (10, .69), (12.9, .23), (16.1, .22),
                     (19.1, .21), (22, .61), (27.625, .23), (30, .57)]:
    if time >= .84:
        add(up, time - .84, impact * .35, -.21)
    add(down, time, impact, .12)

with wave.open(argv[1], "wb") as output:
    output.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
    frames = array("h")
    for index in range(LENGTH):
        t = index / RATE
        fade = min(1, t * 44, max(0, (DURATION - t) / .67))
        for signal in (LEFT[index], RIGHT[index]):
            frames.append(round(tanh(signal * 1.24) * 29900 * fade))
    output.writeframes(frames.tobytes())
