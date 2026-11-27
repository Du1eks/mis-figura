# Skida plavu pozadinu sa klipova (video/<ime>-draft.mp4) i pravi public/klipovi/<ime>.mp4: običan H.264 dvostruke visine,
# gore boja, dole providnost kao siva slika ("stacked alpha"). Telo ih spaja WebGL-om; tako miš radi i u Safariju/iOS-u,
# koji ne crta providnost WebM klipa.
# Providnost po "plavosti" d = B - max(R, G): pozadina je jako plava (d ~130), sivo krzno i beonjače neutralni (d ~0),
# pa krzno ostaje potpuno puno (ffmpeg chromakey ga je delimično brisao). Na ivici se plava boja oduzme (despill).
# Pokretanje: python skripte/kljuc.py [ime ...]   (bez imena: svi klipovi)
import subprocess, sys
from pathlib import Path
import numpy as np

KOREN = Path(__file__).resolve().parent.parent
ULAZ, IZLAZ = KOREN / 'video', KOREN / 'public' / 'klipovi'
PUNO, PRAZNO = 35, 85  # d ispod PUNO = neprovidno, iznad PRAZNO = pozadina


def kljuc(rgb: np.ndarray) -> np.ndarray:
    r, g, b = (rgb[..., i].astype(np.int32) for i in range(3))
    d = b - np.maximum(r, g)
    a = np.clip((PRAZNO - d) * 255 // (PRAZNO - PUNO), 0, 255).astype(np.uint8)
    b2 = np.where(d > 0, np.maximum(r, g) + d // 4, b)  # despill: plavi odsjaj pozadine na ivici krzna
    return np.dstack([r, g, np.clip(b2, 0, 255), a]).astype(np.uint8)


def obradi(ime: str):
    ulaz = ULAZ / f'{ime}-draft.mp4'
    w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries',
                                             'stream=width,height', '-of', 'csv=p=0', str(ulaz)], text=True).strip().split(','))
    citaj = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(ulaz), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    izlaz = IZLAZ / f'{ime}.mp4'
    pisi = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h * 2}', '-r', '24', '-i', '-',
                             '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-profile:v', 'main',
                             '-movflags', '+faststart', '-an', str(izlaz)], stdin=subprocess.PIPE)
    kadar = w * h * 3
    while (buf := citaj.stdout.read(kadar)) and len(buf) == kadar:
        k = kljuc(np.frombuffer(buf, np.uint8).reshape(h, w, 3))
        pisi.stdin.write(np.vstack([k[..., :3], np.repeat(k[..., 3:], 3, axis=2)]).tobytes())
    pisi.stdin.close(); pisi.wait(); citaj.wait()
    print(ime, izlaz.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    # provera ključa: pozadina providna, sivo krzno i beonjača pune
    t = kljuc(np.array([[[36, 65, 195], [150, 150, 155], [240, 240, 248], [235, 160, 170], [120, 190, 40]]], np.uint8))
    assert t[0, 0, 3] == 0 and t[0, 1, 3] == 255 and t[0, 2, 3] == 255 and t[0, 3, 3] == 255 and t[0, 4, 3] == 255, t
    IZLAZ.mkdir(parents=True, exist_ok=True)
    imena = sys.argv[1:] or sorted(p.name.removesuffix('-draft.mp4') for p in ULAZ.glob('*-draft.mp4'))
    for ime in imena:
        obradi(ime)
