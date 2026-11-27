# mis-figura

Živi miš sa mozgom, za ubacivanje u aplikacije.

- **Telo:** 9 video klipova u petlji (`public/klipovi/*.mp4`: H.264 gore boja, dole providnost; WebGL ih spaja, pa radi i u Safariju/iOS-u): miruje, maše, jede, slavi, ljut, spava, mućka, kuva, gotovo. `src/telo.ts` pušta klip koji mozak izabere.
- **Mozak:** `src/mozak.ts`, bez Reacta: prima događaje iz aplikacije i bira radnju po prioritetu. Ima opcionu AI utičnicu (`misli`).
- **React:** `import { MisFigura } from 'mis-figura/react'`.
- **Klipovi:** izvorni klipovi su u `video/*-draft.mp4`; `python skripte/kljuc.py` skida plavu pozadinu i pravi `public/klipovi/*.mp4`.

Igralište: `npm install`, pa `npm run dev`. Testovi: `npm test`. Build biblioteke: `npm run build`.
