# Musique d'horreur originale (création L'Heure des Légendes) : nappe grave, dissonances, battements, coups sourds.
import numpy as np, wave, sys
SR = 44100
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 100
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
rng = np.random.default_rng(seed)
t = np.arange(int(SR * dur)) / SR
out = np.zeros((2, len(t)))

def env(a, r):
    e = np.ones_like(t)
    e = np.minimum(e, t / a)
    e = np.minimum(e, (dur - t) / r)
    return np.clip(e, 0, 1)

def nappe(f, amp, lfo, pan):
    x = np.zeros_like(t)
    for k, g in [(1, 1), (2, 0.35), (3, 0.18), (5, 0.06)]:
        x += g * np.sin(2 * np.pi * f * k * t + np.sin(2 * np.pi * 0.07 * t) * 0.6 * k)
    x *= amp * (0.6 + 0.4 * np.sin(2 * np.pi * lfo * t + rng.uniform(0, 6)))
    out[0] += x * (1 - pan); out[1] += x * pan

base = [55.0, 49.0, 58.27][seed % 3]
nappe(base, 0.20, 0.05, 0.5)
nappe(base * 1.006, 0.16, 0.043, 0.3)
nappe(base * 1.5 * 1.059, 0.07, 0.031, 0.7)   # quinte + demi-ton : dissonance
nappe(base * 4 * 1.0595, 0.025, 0.09, 0.2)
nappe(base * 4 * 1.12, 0.02, 0.07, 0.8)

# souffle filtré
n = rng.standard_normal(len(t))
k = np.ones(400) / 400
souffle = np.convolve(n, k, mode="same") * 0.5
souffle *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.04 * t)
out += souffle * 0.6

# sifflements aigus qui glissent
for _ in range(int(dur / 14)):
    d0 = rng.uniform(4, dur - 8); L = rng.uniform(4, 7)
    m = (t >= d0) & (t < d0 + L)
    tt = t[m] - d0
    f = rng.uniform(900, 1400) * (1 - 0.12 * tt / L)
    ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.sin(np.pi * tt / L) ** 2
    s = np.sin(ph) * e * 0.035
    p = rng.uniform(0.2, 0.8)
    out[0][m] += s * (1 - p); out[1][m] += s * p

# battements de coeur et coups sourds
def coup(at, amp, f0=48):
    m = (t >= at) & (t < at + 1.2)
    tt = t[m] - at
    s = np.sin(2 * np.pi * f0 * tt * (1 - 0.3 * tt)) * np.exp(-tt * 6) * amp
    out[0][m] += s; out[1][m] += s
pos = 10.0
while pos < dur - 6:
    if rng.random() < 0.55:
        for b in range(rng.integers(4, 9)):
            coup(pos + b * 0.85, 0.35); coup(pos + b * 0.85 + 0.22, 0.22)
        pos += 12
    else:
        coup(pos, 0.6, 38); pos += rng.uniform(7, 12)

# réverbération simple
ir_len = int(SR * 2.5)
ir = rng.standard_normal(ir_len) * np.exp(-np.arange(ir_len) / SR * 2.2)
ir /= np.abs(ir).sum() / 6
for c in range(2):
    wet = np.fft.irfft(np.fft.rfft(out[c], len(t) + ir_len) * np.fft.rfft(ir, len(t) + ir_len))[: len(t)]
    out[c] = out[c] * 0.7 + wet * 0.5
out *= env(3, 4)
out /= np.abs(out).max() / 0.8
data = (out.T * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
