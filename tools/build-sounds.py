"""Builds sounds/<style>.js: one small MP3 per art style with every note its music needs.

Recordings come from two open libraries (clone them first):
  VCSL   https://github.com/sgossner/VCSL                    CC0
  FLUID  https://github.com/gleitz/midi-js-soundfonts        FluidR3_GM, CC BY 3.0
Indian drums and the tanpura are modelled, as neither library has them.
Usage: python3 tools/build-sounds.py VCSL_DIR FLUID_DIR OUT_DIR [style ...]   (needs numpy and ffmpeg)
"""
import base64, glob, json, os, re, subprocess, sys
import numpy as np

SR = 44100
VCSL, FLUID, OUT = sys.argv[1:4]
rand = np.random.default_rng(7)
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
hz = lambda m: 440*2**((m - 69)/12)

# ---------- helpers ----------
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)

def filt(x, lo=0, hi=0, slope=4):
    X = np.fft.rfft(x, len(x) + 4096); f = np.fft.rfftfreq(len(x) + 4096, 1/SR); H = np.ones_like(f)
    if hi: H /= np.sqrt(1 + (f/hi)**slope)
    if lo: H /= np.sqrt(1 + (lo/np.maximum(f, 1))**slope)
    return np.fft.irfft(X*H)[:len(x)]

def onset(x, keep=.003):
    e = np.abs(x); i = np.argmax(e > .03*e.max()); return x[max(0, i - int(keep*SR)):]

def pitch(x, near):
    """The true pitch of a note, as a fractional MIDI number, given a guess whose octave may be wrong."""
    a = x[int(.12*SR):int(.12*SR) + 16384]
    if len(a) < 6000: a = x[:16384]
    a = a - a.mean(); n = len(a); S = np.fft.rfft(a*np.hanning(n), 2*n); ac = np.fft.irfft(np.abs(S)**2); ac /= ac[0]
    best = None
    for o in (24, 12, 0, -12):
        m = near + o; per = SR/hz(m); lo, hi = int(per*.955), int(per*1.047) + 2
        if hi >= n//2 or lo < 8: continue
        k = lo + int(np.argmax(ac[lo:hi])); v = ac[k]
        if best is None or v > best[0]*1.12: best = (v, k)
    k = best[1]; mult = max(1, min(12, int((n//3)/k))); K = k*mult; w = max(2, mult)            # refine over many periods
    j = K - w + int(np.argmax(ac[K - w:K + w + 1])); y0, y1, y2 = ac[j - 1], ac[j], ac[j + 1]; j += (y0 - y2)/(2*(y0 - 2*y1 + y2) or 1)
    return 69 + 12*np.log2(SR/(j/mult)/440)

def finish(x, dur, fade=.12, rms=None):
    x = x[:int(dur*SR)].copy(); n = min(len(x), int(fade*SR)); x[-n:] *= np.linspace(1, 0, n)**1.5; return x

def loud(x, a=0):  # loudness of the first part, where the ear judges it
    y = filt(x[int(a*SR):int((a + .4)*SR)], lo=180, slope=2); return np.sqrt(np.mean(y**2)) + 1e-9

def looped(x, a, b, fade=.3):
    """Make the stretch a..b repeat without a seam, by melting its end into what comes before its start. The end is moved a little so the two waves line up."""
    A, n = int(a*SR), int(fade*SR); head = x[A - n:A]; lo, hi = int((b - .02)*SR), min(int(b*SR), len(x)); part = x[lo - n:hi]; N = 2*len(part)
    match = np.fft.irfft(np.fft.rfft(part, N)*np.conj(np.fft.rfft(head, N)), N)[:hi - lo]; power = np.cumsum(np.concatenate([[0], part**2])); size = np.sqrt((power[n:n + hi - lo] - power[:hi - lo])*np.dot(head, head)) + 1e-12
    k = int(np.argmax(match/size)); r, B = match[k]/size[k], lo + k; x = x.copy(); t = np.linspace(0, np.pi/2, n); r = max(r, 0)
    x[B - n:B] = (x[B - n:B]*np.cos(t) + head*np.sin(t))/np.sqrt(1 + 2*r*np.sin(t)*np.cos(t)); return np.concatenate([x[:B], x[A:A + int(.08*SR)]]), A/SR, B/SR

def steady(x, rise=.7):
    """A finger on a glass comes and goes; hold it at one level, with a slow start."""
    e = np.sqrt(np.maximum(filt(x**2, hi=3), 0)); return x/np.maximum(e, .12*e.max())*np.minimum(1, np.arange(len(x))/(rise*SR))

# ---------- sources ----------
def fluid(name, midi): return load(f'{FLUID}/FluidR3_GM/{name}-mp3/{FLAT[midi % 12]}{midi//12 - 1}.mp3')
def vcsl(pattern): return sorted(glob.glob(f'{VCSL}/{pattern}', recursive=True))
def label(path):
    m = re.search(r'(?:^|_)([A-Ga-g]#?)(\d)(?=_)', '_' + os.path.basename(path)); return 12*(int(m[2]) + 1) + NOTE[m[1].upper()]

def F(name, notes, dur, hi=0, lo=0, loop=None, fade=.12):  # soundfont notes
    out = []
    for m in notes:
        x = onset(fluid(name, m)); x = filt(x, lo, hi) if hi or lo else x; out.append((m, x, dur, loop, fade))
    return out
def V(pattern, wanted, dur, hi=0, loop=None, fade=.12, near=0):  # library notes, taking the recording closest to each pitch wanted
    have = [];
    for p in vcsl(pattern):
        x = onset(load(p)); have.append((pitch(x, label(p) + near), x))
    out = []
    for w in wanted:
        m, x = min(have, key=lambda h: abs(h[0] - w)); out.append((m, filt(x, 0, hi) if hi else x, dur, loop, fade))
    return out
def H(paths, dur, hi=0, lo=0, fade=.08):  # hits with no pitch: several takes, picked at random when played
    return [(0, filt(onset(load(p)), lo, hi) if hi or lo else onset(load(p)), dur, None, fade) for p in paths]
def made(*xs): return [(m, x, len(x)/SR, None, .06) for m, x in xs]
def blend(a, b, k): return [(m, x[:min(len(x), len(y))]/loud(x) + k*y[:min(len(x), len(y))]/loud(y), d, l, f) for (m, x, d, l, f), (_, y, *_r) in zip(a, b)]

# ---------- modelled instruments ----------
T = lambda d: np.arange(int(d*SR))/SR
def tone(f, t, dec, drop=0, k=30): return np.sin(2*np.pi*np.cumsum(f*(1 + drop*np.exp(-t*k)))/SR)*np.exp(-t/dec)
def slap(t, dec, lo, hi): return filt(rand.standard_normal(len(t))*np.exp(-t/dec), lo, hi)
def mridangam(stroke, sa=146.8):
    """The loaded skin rings in whole-number harmonics of Sa (Raman): dheem sounds the 1st, chapu the 2nd, nam the 3rd. Thom is the bass side."""
    if stroke == 'thom': t = T(.75); return tone(sa/2, t, .2, .32, 26) + .35*tone(sa, t, .1, .3, 26) + .5*slap(t, .008, 80, 900)
    if stroke == 'ta': t = T(.16); return .5*tone(sa*3, t, .018) + .4*tone(sa*5, t, .012) + 1.3*slap(t, .009, 500, 5000)
    t = T(.7); mix = {'dheem': [1, .55, .3, .12, .06], 'chapu': [.25, 1, .35, .3, .12], 'nam': [.06, .22, 1, .34, .3]}[stroke]; dec = {'dheem': .22, 'chapu': .16, 'nam': .2}[stroke]
    return sum(a*tone(sa*(i + 1), t, dec/(1 + .28*i), .012, 18) for i, a in enumerate(mix)) + .5*slap(t, .006, 700, 6500)
def ghatam(kind):  # a clay pot: air in the belly, and the ringing clay
    t = T(.35)
    if kind == 'belly': return tone(118, t, .09, .18, 30) + .25*slap(t, .01, 200, 1500)
    return sum(a*tone(f, t, d) for f, a, d in [(1040, 1, .05), (1720, .6, .035), (2650, .45, .025), (3900, .2, .015)]) + .5*slap(t, .004, 1500, 9000)
def edakka(f=261.6):  # a small drum with a definite pitch and thin snares, struck with a stick and bent by squeezing
    t = T(.62); b = sum(a*tone(f*k, t, d, .02, 25) for k, a, d in [(1, 1, .15), (2, .62, .11), (3, .4, .08), (4, .2, .05), (5.02, .12, .04)]); buzz = slap(t, .07, 1800, 7000)
    return b + .22*buzz*(1 + np.sin(2*np.pi*f*t)) + .45*slap(t, .004, 900, 8000)
def chenda(kind):  # a tall drum hit with sticks: hard, bright and dry
    t = T(.28); f = {'hi': 349, 'lo': 196}[kind]; return tone(f, t, .055, .22, 60) + .5*tone(f*1.59, t, .035, .2, 60) + .35*tone(f*2.3, t, .025) + .9*slap(t, .012, 600, 7500)
def tanpura(f):
    """Its bridge grazes the string, so each pluck opens bright and the overtones fall away one by one like a slow sweep."""
    t = T(4.6); out = 0; sweep = 4 + 20*np.exp(-t/1.25)
    for k in range(1, 38):
        if f*k > 9000: break
        out = out + (.16/k**.35 + .75*np.exp(-((k - sweep)/3.6)**2)/k**.25)*np.exp(-t*(.55 + .03*k))*np.sin(2*np.pi*f*k*t*(1 + 1e-6*k*k) + rand.uniform(0, 6))
    return out*np.minimum(1, t/.012)
def chengila(f=392):  # a flat bronze disc struck with a stick
    t = T(1.9); return sum(a*tone(f*k, t, d) for k, a, d in [(1, 1, .7), (1.51, .6, .55), (2.09, .5, .42), (2.72, .4, .3), (3.76, .3, .2), (5.1, .2, .12)]) + .4*slap(t, .01, 1200, 9000)

lazy = lambda fn: fn
KITS = {
  'glowgrove': lazy(lambda: {
    'kalimba': V('Idiophones/Plucked Idiophones/Kalimba, Tanzania/*', [62, 66, 70, 74, 78, 83], 1.5, near=12),
    'glass': [(m, steady(x), d, l, f) for m, x, d, l, f in V('Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*', [75, 82], 5, loop=(2.2, 4.8))],
    'chime': V('Idiophones/Struck Idiophones/Hand Chimes/*', [74, 78, 82, 86], 2.4),
    'harp': V('Chordophones/Composite Chordophones/Folk Harp/*_v2_*', [38, 44, 50, 56], 2.2),
    'soft': made((0, tone(74, T(.4), .09, .9, 40) + .12*slap(T(.4), .01, 100, 900))),
    'seeds': H(vcsl('Idiophones/Struck Idiophones/Shaker, Small/*')[:3], .3, lo=1200) }),
  'kalamkari': lazy(lambda: {
    'veena': blend(F('sitar', [45, 50, 55, 60, 65, 70, 75], 2.3, hi=3200), F('acoustic_guitar_nylon', [45, 50, 55, 60, 65, 70, 75], 2.3), .8),
    'violin': F('violin', [57, 62, 67, 72], 2.4, hi=5200, loop=(.9, 2.1)),
    'tanpura': made((38, tanpura(hz(38))), (50, tanpura(hz(50)))),
    'thom': made((0, mridangam('thom'))), 'dheem': made((0, mridangam('dheem'))), 'nam': made((0, mridangam('nam'))), 'chapu': made((0, mridangam('chapu'))), 'ta': made((0, mridangam('ta')), (0, mridangam('ta'))),
    'pot': made((0, ghatam('belly'))), 'clay': made((0, ghatam('clay')), (0, ghatam('clay'))) }),
  'kagenashi': lazy(lambda: {
    'koto': F('koto', [50, 55, 60, 65, 70, 75, 80, 86], 1.9),
    'shamisen': F('shamisen', [57, 62, 67, 72, 77], 1),
    'fue': F('piccolo', [74, 79, 84], 2.3, hi=6000, loop=(.9, 2.1)),
    'odaiko': H([f'{FLUID}/FluidR3_GM/taiko_drum-mp3/C3.mp3'], 1.5), 'shime': H(vcsl('Membranophones/Struck Membranophones/Bongos/BongoH_HitMuted1_v3*'), .22, lo=250),
    'cymbal': H(vcsl('Idiophones/Struck Idiophones/Finger Cymbals/*'), 1.1), 'furin': H(vcsl('Idiophones/Struck Idiophones/Triangles/Triangle6_Hit_v1_rr1*'), 1.8) }),
  'kerala': lazy(lambda: {
    'edakka': made((60, edakka(hz(60))), (72, edakka(hz(72)))),
    'flute': F('flute', [67, 72, 77, 82], 2.4, hi=3600, loop=(.9, 2.1)), 'kuzhal': F('shanai', [67, 72, 77], 2.2, hi=5000, loop=(.8, 2)),
    'tanpura': made((36, tanpura(hz(36))), (48, tanpura(hz(48)))),
    'chengila': made((0, chengila())), 'chenda': made((0, chenda('hi')), (0, chenda('hi'))), 'low': made((0, chenda('lo'))), 'maddalam': made((0, mridangam('thom', 130.8))), 'toppi': made((0, mridangam('chapu', 130.8))),
    'ilathalam': H(vcsl('Idiophones/Struck Idiophones/Clash Cymbals 1/cymbal_crash1_short*'), .5, lo=500) }),
  'shuimo': lazy(lambda: {
    'zheng': V('Chordophones/Zithers/Dan Tranh/Normal/*', [47, 51, 54, 59, 63, 66, 71, 75, 78, 83], 2.3, near=12),
    'sweepup': H(vcsl('Chordophones/Zithers/Dan Tranh/Gliss/Gliss_Up_Med*'), 3.6, fade=1), 'sweepdown': H(vcsl('Chordophones/Zithers/Dan Tranh/Gliss/Gliss_Dwn_Med*'), 3.6, fade=1),
    'xiao': F('shakuhachi', [63, 68, 73, 78], 2.4, hi=3800, loop=(1, 2.1)), 'erhu': F('violin', [56, 61, 66, 71, 76], 2.4, hi=2600, lo=420, loop=(.9, 2.1)),
    'yangqin': F('dulcimer', [56, 63, 70], 1.6), 'block': H(vcsl('Idiophones/Struck Idiophones/Claves/Claves1_Hit_v2*'), .25, hi=2600) }),
  'gothic': lazy(lambda: {
    'organ': V("Aerophones/Edge-blown Aerophones/Renaissance Organ/8'/*", [50, 57, 62, 69], 3.4, loop=(1.4, 3.2)),
    'choir': F('choir_aahs', [50, 57, 62, 69], 2.6, loop=(1.1, 2.3)),
    'vielle': F('fiddle', [62, 67, 72, 77], 2.4, hi=4200, loop=(.9, 2.1)), 'recorder': V('Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib/*', [65, 70, 75, 80], 2.2, loop=(.9, 2)),
    'harp': V('Chordophones/Composite Chordophones/Folk Harp/*_v2_*', [50, 56, 62, 68, 74], 1.8), 'psaltery': V('Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck/*', [70, 74, 78, 82], 1.6),
    'tabor': H(vcsl('Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v2*'), .8), 'bell': V('Idiophones/Struck Idiophones/Tubular Bells 1/*_p*', [62], 3.4, fade=1) }),
  'ndebele': lazy(lambda: {
    'guitar': F('acoustic_guitar_steel', [43, 48, 53, 58, 63, 68, 73, 79], 1.6), 'voices': F('choir_aahs', [59, 64, 69, 74], 2.6, loop=(1.1, 2.3)), 'caller': F('voice_oohs', [67, 72, 77], 2.4, loop=(1, 2.1)),
    'concertina': F('accordion', [67, 72, 77], 2.2, hi=5000, loop=(.9, 2)), 'bass': F('acoustic_bass', [31, 36, 41], 1.1),
    'claps': H(vcsl('Idiophones/Struck Idiophones/Claps/Clap_rr[1-4]*'), .35), 'rattles': H(vcsl('Idiophones/Struck Idiophones/Shaker, Large/*Shake1[DU]*'), .3, lo=600), 'clappers': H(vcsl('Idiophones/Struck Idiophones/Claves/Claves1_Hit_v2*'), .25),
    'drum': H(vcsl('Membranophones/Struck Membranophones/Conga/Tumba_HitN_v3*'), .6), 'drumhigh': H(vcsl('Membranophones/Struck Membranophones/Conga/Conga_HitN_v2*'), .4) }),
  'tenango': lazy(lambda: {
    'jarana': F('acoustic_guitar_nylon', [55, 60, 65, 70, 75, 80], 1.1), 'huapanguera': F('acoustic_guitar_steel', [40, 45, 50, 55], 1.3, hi=3200),
    'violin': F('fiddle', [62, 67, 72, 77, 82], 2.4, hi=6500, loop=(.9, 2.1)),
    'heel': H(vcsl('Idiophones/Struck Idiophones/Cajon/Cajon_hit1_f*'), .4), 'toe': H(vcsl('Idiophones/Struck Idiophones/Cajon/Cajon_hit3_f*'), .25), 'azote': H(vcsl('Idiophones/Struck Idiophones/Cajon/Cajon_hit2_f*'), .12, lo=900) }),
}

def build(style):
    gap = np.zeros(int(.07*SR)); t = T(.004); parts = [np.zeros(int(.12*SR)), .9*np.sin(2*np.pi*1500*t), np.zeros(int(.3*SR))]; at = sum(map(len, parts)); kit = {}
    for name, notes in KITS[style]().items():
        kit[name] = []; ref = None
        for m, x, dur, loop, fade in notes:
            x = x - x.mean() if m else x
            if loop: x, a, b = looped(x, *loop); ends = [round(a, 5), round(b, 5)]
            else: x = finish(x, dur, fade); ends = []
            x = x/loud(x, loop[0] if loop else 0)*.09 if m else x/np.abs(x).max()*.8     # notes to one loudness, hits to one height
            x *= min(1, .93/np.abs(x).max()); kit[name].append([round(float(m), 3), round(at/SR, 4), round(len(x)/SR, 3), *ends]); parts += [x, gap]; at += len(x) + len(gap)
    s = np.concatenate(parts); mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '32000', '-c:a', 'libmp3lame', '-b:a', '56k', '-f', 'mp3', '-'], input=s.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    with open(f'{OUT}/{style}.js', 'w') as f: f.write(f'// Built by tools/build-sounds.py. Sources and licences: sounds/CREDITS.md\nSOUNDS({json.dumps(style)},{json.dumps(kit, separators=(",", ":"))},"{base64.b64encode(mp3).decode()}");\n')
    print(style, f'{at/SR:.0f}s {len(mp3)//1024}KB', {k: [z[0] for z in v] for k, v in kit.items() if v[0][0]})

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for s in sys.argv[4:] or KITS: build(s)
