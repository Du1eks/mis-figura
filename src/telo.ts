// Telo miša: video klipovi (Seedance, providna pozadina) umesto Rive kostiju, pa se ruke ne lome i izrazi su pravi pokret.
// Svaka radnja je jedan klip u petlji koji počinje i završava se istom pozom; mozak bira radnju, telo seče na novi klip.
// Klipovi su kadrirani malo različito, pa svaki ima korekciju (POMERAJ) u odnosu na "miruje".
import type { Mozak, Radnja } from './mozak.ts'

const SIRINA = 560, VISINA = 752 // dimenzije klipova
const DNO = 630 // klipovi slavi/spava/mucka nemaju stopala u kadru, pa se dno seče za sve (miš stoji iza donje ivice)
// s = razmera, x/y = pomeraj (px klipa), izmereno na prvom kadru u odnosu na "miruje": po marami za slavi i spava
// (pri spavanju uši padnu, pa bi mera po ušima umanjila miša), po ušima za ostale (u Laboratoriji sjaj boce zbuni meru marame)
const POMERAJ: Record<Radnja, { s: number; x: number; y: number }> = {
  miruje: { s: 1, x: 0, y: 0 }, mase: { s: 1, x: 0, y: 2 }, jede: { s: 1, x: 0, y: 2 }, ljut: { s: 1, x: 0, y: 2 },
  slavi: { s: 0.862, x: 32.4, y: -5.8 }, spava: { s: 0.845, x: 47, y: 20.2 },
  mucka: { s: 0.834, x: 60.7, y: 44 }, kuva: { s: 1.039, x: 5, y: 5.1 }, gotovo: { s: 1.039, x: 5, y: 5.1 },
}

export function napraviTelo(okvir: HTMLElement, mozak: Mozak, { klipovi = '/klipovi/', sirina = 436 }: { klipovi?: string; sirina?: number } = {}) {
  const k = sirina / SIRINA
  Object.assign(okvir.style, { position: 'relative', overflow: 'hidden', width: `${sirina}px`, height: `${DNO * k}px` })
  const videi = {} as Record<Radnja, HTMLVideoElement>
  for (const r of Object.keys(POMERAJ) as Radnja[]) {
    const v = document.createElement('video')
    Object.assign(v, { src: `${klipovi}${r}.webm`, muted: true, loop: true, playsInline: true, preload: r === 'miruje' ? 'auto' : 'metadata' })
    v.setAttribute('aria-hidden', 'true')
    const p = POMERAJ[r]
    Object.assign(v.style, {
      position: 'absolute', left: '0', top: '0', width: `${SIRINA}px`, height: `${VISINA}px`, transformOrigin: '0 0',
      transform: `scale(${k}) translate(${p.x}px, ${p.y}px) scale(${p.s})`, opacity: '0',
    })
    okvir.append(v)
    videi[r] = v
  }
  // ostali klipovi se učitaju kad se prvi prikaže, da miš ne čeka na 3 MB pre prvog kadra
  videi.miruje.addEventListener('playing', () => { for (const v of Object.values(videi)) v.preload = 'auto' }, { once: true })

  // Čist rez umesto pretapanja: pri pretapanju se dve različite poze vide preko sebe (dva miša).
  // Novi klip postaje vidljiv tek kad je njegov prvi kadar nacrtan, i tog trenutka stari nestaje.
  let tekuci: Radnja | null = null
  let prikazan: HTMLVideoElement | null = null
  const odjavi = mozak.naIzlaz(({ radnja }) => {
    if (radnja === tekuci) return
    tekuci = radnja
    const novi = videi[radnja]
    const prikazi = () => {
      if (tekuci !== radnja) return // u međuvremenu je izabrana druga radnja
      novi.style.opacity = '1'
      if (prikazan && prikazan !== novi) { prikazan.style.opacity = '0'; prikazan.pause() }
      prikazan = novi
    }
    novi.currentTime = 0
    if ('requestVideoFrameCallback' in novi) novi.requestVideoFrameCallback(prikazi)
    else (novi as HTMLVideoElement).addEventListener('playing', prikazi, { once: true })
    novi.play().catch(prikazi) // autoplay sme da padne (npr. ušteda baterije); tada ostaje prvi kadar
  })

  return {
    unisti() {
      odjavi()
      for (const v of Object.values(videi)) { v.pause(); v.remove() }
    },
  }
}
