"""Phoneme lip-sync: recognise word timings with Vosk, expand words to phonemes
with CMUdict, and write a 40 fps viseme track per clip to visemes.json.

Viseme codes:
  X rest  M lips closed (m b p)  A open (aa ae ah ay aw)  E wide (iy ih ey eh y)
  O round (ow ao oy)  U small round (uw uh w)  F lip-bite (f v)  L tongue/teeth (l th dh t d n s z)
  C teeth round (ch jh sh zh)  K open mid (k g ng hh)  R r/er
  H non-speech voiced sound (cough, laugh, sigh): driven by loudness
"""
import json, os, sys, re
import numpy as np, miniaudio, pronouncing
from vosk import Model, KaldiRecognizer, SetLogLevel

SetLogLevel(-1)
MODEL = sys.argv[1]
FPS = 40
P2V = {}
for p in 'AA AE AH AY AW'.split(): P2V[p] = 'A'
for p in 'IY IH EY EH Y'.split(): P2V[p] = 'E'
for p in 'OW AO OY'.split(): P2V[p] = 'O'
for p in 'UW UH W'.split(): P2V[p] = 'U'
for p in 'M B P'.split(): P2V[p] = 'M'
for p in 'F V'.split(): P2V[p] = 'F'
for p in 'L TH DH T D N S Z'.split(): P2V[p] = 'L'
for p in 'CH JH SH ZH'.split(): P2V[p] = 'C'
for p in 'K G NG HH'.split(): P2V[p] = 'K'
for p in 'R ER'.split(): P2V[p] = 'R'
VOWEL = set('A E O U R'.split())

LET = {'a': 'A', 'e': 'E', 'i': 'E', 'o': 'O', 'u': 'U', 'y': 'E', 'm': 'M', 'b': 'M', 'p': 'M', 'f': 'F', 'v': 'F',
       'w': 'U', 'r': 'R', 'c': 'K', 'k': 'K', 'g': 'K', 'h': 'K', 'q': 'K', 'x': 'K', 'j': 'C'}


def phones(word):
    pr = pronouncing.phones_for_word(word.lower())
    if pr:
        return [P2V.get(re.sub(r'\d', '', p), 'L') for p in pr[0].split()]
    out = []
    for ch in word.lower():
        if ch.isalpha():
            v = LET.get(ch, 'L')
            if not out or out[-1] != v:
                out.append(v)
    return out or ['A']


def main():
    model = Model(MODEL)
    env = json.load(open('audio.json', encoding='utf-8'))
    out = {}
    for f in sorted(os.listdir('audio')):
        if not f.endswith('.mp3'):
            continue
        cid = f[:-4]
        dec = miniaudio.decode_file(os.path.join('audio', f), output_format=miniaudio.SampleFormat.SIGNED16, nchannels=1, sample_rate=16000)
        pcm = np.frombuffer(dec.samples, dtype=np.int16)
        rec = KaldiRecognizer(model, 16000)
        rec.SetWords(True)
        words = []
        b = pcm.tobytes()
        for i in range(0, len(b), 8000):
            if rec.AcceptWaveform(b[i:i + 8000]):
                words += json.loads(rec.Result()).get('result', [])
        words += json.loads(rec.FinalResult()).get('result', [])
        n = int(len(pcm) / 16000 * FPS) + 1
        track = ['X'] * n
        for w in words:
            ph = phones(w['word'])
            s, e = w['start'], w['end']
            wts = [1.6 if p in VOWEL else 1.0 for p in ph]
            tot = sum(wts)
            t = s
            for p, wt in zip(ph, wts):
                d = (e - s) * wt / tot
                for k in range(int(t * FPS), min(n, int((t + d) * FPS) + 1)):
                    track[k] = p
                t += d
        # voiced but unrecognised (coughs, laughs, sighs): loudness-driven
        e = env[cid]['e'] if cid in env else ''
        for k in range(min(n, len(e))):
            if track[k] == 'X' and int(e[k]) >= 3:
                track[k] = 'H'
        out[cid] = {'v': ''.join(track), 'w': [[round(w['start'], 2), round(w['end'], 2), w['word']] for w in words]}
        print(cid, len(words), ' '.join(w['word'] for w in words)[:110])
    json.dump(out, open('visemes.json', 'w', encoding='utf-8'))


main()
