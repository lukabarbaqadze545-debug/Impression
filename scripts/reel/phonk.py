"""Synthesize an original phonk-inspired instrumental. No samples are used."""

from math import exp, sin, tanh, tau
import struct
import sys
import wave

RATE = 44100
SECONDS = 36
BEAT = 0.4
CUTS = (0.0, 0.96, 1.76, 3.0, 5.3, 7.6, 10.0, 12.9, 16.1, 19.1, 22.0, 30.0)
BASS = (55.0, 55.0, 49.0, 49.0, 65.4, 65.4, 58.27, 49.0)
LEAD = (622.25, 659.25, 622.25, 466.16, 523.25, 622.25, 783.99, 659.25)
KICKS = {0, 3, 6, 8, 10, 13}
BELLS = {0, 2, 3, 5, 7, 8, 10, 11, 12, 14, 15}
TRAIL = {2, 4, 7, 10, 13, 15}
samples = bytearray()
noise_seed = 619377
last_noise = 0.0

for i in range(RATE * SECONDS):
    time = i / RATE
    measure = time % (4 * BEAT)
    division = int(measure / (BEAT / 4))
    step = measure % (BEAT / 4)
    group = int(time / (4 * BEAT)) % 8
    beat = time % BEAT
    intro = min(1.0, time * 14)
    ending = min(1.0, (SECONDS - time) * 2.7)
    before = 3.0 < time < 9.68
    pause = 9.68 <= time < 9.96
    full_kit = 0.43 if before else 1.0

    noise_seed = (1664525 * noise_seed + 1013904223) & 0xffffffff
    noise = noise_seed / 2147483648 - 1
    high_noise = noise - last_noise * 0.78
    last_noise = noise

    kick = 0.0
    if division in KICKS:
        kick = 0.51 * sin(tau * (46 * step + 3.3 * (1 - exp(-step * 32)))) * exp(-step * 26) * min(1, step * 480)

    bass_note = BASS[group]
    phase = tau * (bass_note * time - 1.6 * exp(-beat * 10))
    bass = tanh(1.65 * sin(phase) + .32 * sin(phase * 2) + .14 * sin(phase * 4))
    bass *= .32 * (0.62 + .38 * sin(beat * 5) ** 2) * (1 - .56 * min(1, abs(kick) * 4))

    clap = 0.0
    if division in (4, 12):
        pattern = exp(-step * 36) + 0.42 * exp(-abs(step - .019) * 180)
        clap = high_noise * .23 * pattern * min(1, step * 800)

    hat = high_noise * (0.10 if division in TRAIL else 0.035) * exp(-step * 125) * min(1, step * 1100)
    bell = 0.0
    if division in BELLS:
        tone = LEAD[(division // 2 + 2 * group) % 8]
        signal = sin(tau * tone * step) + .57 * sin(tau * tone * 1.482 * step) + .18 * sin(tau * tone * 2.181 * step)
        bell = tanh(signal * 1.8) * exp(-step * 20) * min(1, step * 760) * (0.105 if before else 0.22)

    impact = 0
    for cut in CUTS:
        d = time - cut
        if -.24 <= d <= .34:
            impact += (
                .135 * sin(tau * (53 * d + .8 * sin(d * 14))) * exp(-max(d, 0) * 11)
                + high_noise * .045
            ) * max(0, 1 - abs(d) * 3.1)
    body = (kick * .88 + bass * full_kit + clap + hat + impact) * (.2 if pause else 1)
    drift = .58 + .24 * sin(time * 1.4)
    envelope = intro * ending * 28900
    samples.extend(struct.pack("<hh",
        round(tanh(body + bell * drift) * envelope),
        round(tanh(body + bell * (1.18 - drift)) * envelope)))

with wave.open(sys.argv[1], "wb") as output:
    output.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
    output.writeframes(samples)
