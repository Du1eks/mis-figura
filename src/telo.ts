// Telo miša: video klipovi (Seedance, providna pozadina) umesto Rive kostiju, pa se ruke ne lome i izrazi su pravi pokret.
// Svaka radnja je jedan klip u petlji koji počinje i završava se istom pozom; mozak bira radnju, telo seče na novi klip.
// Klipovi su kadrirani malo različito, pa svaki ima korekciju (POMERAJ) u odnosu na "miruje".
import type { Mozak, Radnja } from './mozak.ts'

const SIRINA = 560, VISINA = 752 // dimenzije klipova
// Prozor u klip (koordinate "miruje"): stopala su na ~687, a sa strane je prazno, pa se gleda samo ovaj deo i miš je veći
const PROZOR = { x: 30, y: 60, w: 500, h: 645 }
// s = razmera, x/y = pomeraj (px klipa), izmereno na prvom kadru u odnosu na "miruje": po marami za slavi i spava
// (pri spavanju uši padnu, pa bi mera po ušima umanjila miša), po ušima za ostale (u Laboratoriji sjaj boce zbuni meru marame).
// bezStopala: model je u tom klipu odsekao stopala, pa donja ivica klipa meko nestaje umesto oštrog reza
const POMERAJ: Record<Radnja, { s: number; x: number; y: number; bezStopala?: true }> = {
  miruje: { s: 1, x: 0, y: 0 }, mase: { s: 1, x: 0, y: 2 }, jede: { s: 1, x: 0, y: 2 }, ljut: { s: 1, x: 0, y: 2 },
  slavi: { s: 0.862, x: 32.4, y: -5.8, bezStopala: true }, spava: { s: 0.845, x: 47, y: 20.2, bezStopala: true },
  mucka: { s: 0.834, x: 60.7, y: 44, bezStopala: true }, kuva: { s: 1.039, x: 5, y: 5.1 }, gotovo: { s: 1.039, x: 5, y: 5.1 },
}
const MEKO_DNO = 'linear-gradient(to bottom, #000 calc(100% - 70px), transparent)'

// Širinu okvira daje aplikacija (CSS ili opcija sirina); visina ide iz odnosa prozora, a klipovi se skaliraju na širinu
export function napraviTelo(okvir: HTMLElement, mozak: Mozak, { klipovi = '/klipovi/', sirina }: { klipovi?: string; sirina?: number } = {}) {
  Object.assign(okvir.style, { position: 'relative', overflow: 'hidden', aspectRatio: `${PROZOR.w} / ${PROZOR.h}` })
  if (sirina) okvir.style.width = `${sirina}px`
  const videi = {} as Record<Radnja, HTMLVideoElement>
  for (const r of Object.keys(POMERAJ) as Radnja[]) {
    const v = document.createElement('video')
    Object.assign(v, { src: `${klipovi}${r}.webm`, muted: true, loop: true, playsInline: true, preload: r === 'miruje' ? 'auto' : 'metadata' })
    v.setAttribute('aria-hidden', 'true')
    Object.assign(v.style, { position: 'absolute', left: '0', top: '0', width: `${SIRINA}px`, height: `${VISINA}px`, transformOrigin: '0 0', opacity: '0' })
    if (POMERAJ[r].bezStopala) v.style.maskImage = v.style.webkitMaskImage = MEKO_DNO
    okvir.append(v)
    videi[r] = v
  }
  const rasporedi = () => {
    const k = okvir.clientWidth / PROZOR.w
    for (const r of Object.keys(videi) as Radnja[]) {
      const p = POMERAJ[r]
      videi[r].style.transform = `scale(${k}) translate(${p.x - PROZOR.x}px, ${p.y - PROZOR.y}px) scale(${p.s})`
    }
  }
  rasporedi()
  const posmatrac = new ResizeObserver(rasporedi)
  posmatrac.observe(okvir)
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
      posmatrac.disconnect()
      for (const v of Object.values(videi)) { v.pause(); v.remove() }
    },
  }
}
