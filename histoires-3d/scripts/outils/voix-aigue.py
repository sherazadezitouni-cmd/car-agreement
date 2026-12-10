# Rend la voix du narrateur plus aiguë (et plus « cartoon ») sans changer le minutage :
# seuls les blocs sans `qui` (le narrateur) sont montés de N demi-tons ; Papa et la radio ne bougent pas.
# Usage (Mac et Windows) : node scripts/py.mjs scripts/outils/voix-aigue.py <épisode> <demi-tons>   (sauvegarde dans public/voix/<épisode>-original/)
import json, re, shutil, subprocess, sys, os
if len(sys.argv) < 3:
    sys.exit("Usage : node scripts/py.mjs scripts/outils/voix-aigue.py <épisode> <demi-tons>   (ex. geant 3)")
ep, dt = sys.argv[1], float(sys.argv[2])
r = 2 ** (dt / 12)
src = open(f"scripts/episodes/{ep}.mjs", encoding="utf-8").read()
# Quels blocs ont un `qui` : on relit l'ordre des blocs scène par scène dans le fichier d'épisode.
scenes = {}
for m in re.finditer(r'\{ id: "(\w+)", blocs: \[(.*?)\]\}', src, re.S):
    blocs = re.findall(r'^\s*b\((.*)\),?\s*$', m.group(2), re.M)
    # b(dit, affiche) = narrateur ; b(dit, affiche, qui) = personnage (3 chaînes)
    scenes[m.group(1)] = [len(re.findall(r'"(?:[^"\\]|\\.)*"', b)) == 3 for b in blocs]
v = json.loads(re.sub(r'^//.*\r?\n', '', open(f"src/voix/{ep}.ts", encoding="utf-8").read()).replace("export const voix = ", "").rstrip().rstrip(";").removesuffix(" as const"))
sauve = f"public/voix/{ep}-original"
temoin = f"public/voix/{ep}/.aigu"
# Garde-fou : une voix déjà montée sans copie d'origine ne doit pas être montée une 2e fois.
if os.path.exists(temoin) and not os.path.isdir(sauve):
    sys.exit(f"La voix de « {ep} » est déjà montée ({open(temoin, encoding='utf-8').read().strip()} demi-tons) et ses originaux ne sont pas là : rien à faire.")
t_temoin = os.path.getmtime(temoin) if os.path.exists(temoin) else 0
os.makedirs(sauve, exist_ok=True)
for sid, s in v.items():
    f = f"public/{s['src']}"
    orig = f"{sauve}/{os.path.basename(f)}"
    # fichier tout neuf (voix.mjs ou accelere.mjs passés après le dernier montage) → il devient le nouvel original
    if not os.path.exists(orig) or os.path.getmtime(f) > t_temoin:
        shutil.copy(f, orig)
    if sid not in scenes:
        sys.exit(f"La scène « {sid} » de src/voix/{ep}.ts n'est pas dans scripts/episodes/{ep}.mjs : relance node scripts/voix.mjs {ep}.")
    perso = scenes[sid]
    caps = s["captions"]
    assert len(perso) == len(caps), (sid, len(perso), len(caps))
    bornes = [0] + [c["startMs"] / 1000 for c in caps[1:]] + [s["durationInSeconds"] + 1]
    parties, noms = [], []
    for i, p in enumerate(perso):
        a, b = bornes[i], bornes[i + 1]
        chaine = f"[0]atrim={a}:{b},asetpts=PTS-STARTPTS"
        if not p:
            chaine += f",asetrate={44100 * r:.0f},aresample=44100,atempo={1 / r:.6f}"
        parties.append(chaine + f"[p{i}]")
        noms.append(f"[p{i}]")
    filtre = ";".join(parties) + ";" + "".join(noms) + f"concat=n={len(noms)}:v=0:a=1,loudnorm=I=-14:TP=-1:LRA=7,aresample=44100[o]"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", orig, "-filter_complex", filtre, "-map", "[o]", "-ac", "1", "-b:a", "192k", f], check=True)
    d0 = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", orig], capture_output=True, text=True).stdout)
    d1 = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    print(f"{sid}: {d0:.3f} s → {d1:.3f} s, narrateur {sum(not p for p in perso)}/{len(perso)} blocs")
open(temoin, "w", encoding="utf-8").write(f"{dt:g}\n")
