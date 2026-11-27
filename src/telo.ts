// Telo miša: video klipovi (Seedance, providna pozadina) umesto Rive kostiju, pa se ruke ne lome i izrazi su pravi pokret.
// Svaka radnja je jedan klip u petlji koji počinje i završava se istom pozom; mozak bira radnju, telo seče na novi klip.
// Klipovi su kadrirani malo različito, pa svaki ima korekciju (POMERAJ) u odnosu na "miruje".
import type { Mozak, Radnja } from './mozak.ts'

const SIRINA = 560, VISINA = 752 // dimenzije klipova
// Prozor u klip (koordinate "miruje"): stopala su do ~687 (u Laboratoriji do ~720), a sa strane je prazno, pa se gleda samo ovaj deo i miš je veći
const PROZOR = { x: 30, y: 60, w: 500, h: 670 }
type Pomeraj = { s: number; x: number; y: number; stopala?: { src: string; x: number; y: number }; bezStopala?: true }
// s = razmera, x/y = pomeraj (px klipa), izmereno na prvom kadru u odnosu na "miruje": po marami za slavi i spava
// (pri spavanju uši padnu, pa bi mera po ušima umanjila miša), po ušima za ostale (u Laboratoriji sjaj boce zbuni meru marame).
// U klipovima mucka i spava model je odsekao stopala; ispod njih stoji traka sa stopalima iz klipa iste poze
// (kuva iz iste početne slike, odnosno miruje), u koordinatama "miruje". slavi skače, pa mu donja ivica samo meko nestaje.
const POMERAJ: Record<Radnja, Pomeraj> = {
  miruje: { s: 1, x: 0, y: 0 }, mase: { s: 1, x: 0, y: 2 }, jede: { s: 1, x: 0, y: 2 }, ljut: { s: 1, x: 0, y: 2 },
  slavi: { s: 0.862, x: 32.4, y: -5.8, bezStopala: true },
  spava: { s: 0.845, x: 47, y: 20.2, stopala: { src: 'stopala.png', x: 148, y: 616 } },
  mucka: { s: 0.834, x: 60.7, y: 44, stopala: { src: 'stopala-lab.png', x: 94, y: 641 } },
  kuva: { s: 1.039, x: 5, y: 5.1 }, gotovo: { s: 1.039, x: 5, y: 5.1 },
}
const MEKO_DNO = 'linear-gradient(to bottom, #000 calc(100% - 70px), transparent)'
const PUNO: Partial<CSSStyleDeclaration> = { position: 'absolute', left: '0', top: '0', transformOrigin: '0 0' }

// Širinu okvira daje aplikacija (CSS ili opcija sirina); visina ide iz odnosa prozora, a klipovi se skaliraju na širinu
export function napraviTelo(okvir: HTMLElement, mozak: Mozak, { klipovi = '/klipovi/', sirina }: { klipovi?: string; sirina?: number } = {}) {
  Object.assign(okvir.style, { position: 'relative', overflow: 'hidden', aspectRatio: `${PROZOR.w} / ${PROZOR.h}` })
  if (sirina) okvir.style.width = `${sirina}px`
  // svaka radnja je sloj (klip + eventualno traka sa stopalima ispod njega), koji se pali i gasi ceo
  const videi = {} as Record<Radnja, HTMLVideoElement>
  const slojevi = {} as Record<Radnja, HTMLDivElement>
  const stopala: [HTMLImageElement, NonNullable<Pomeraj['stopala']>][] = []
  for (const r of Object.keys(POMERAJ) as Radnja[]) {
    const sloj = document.createElement('div')
    Object.assign(sloj.style, { position: 'absolute', inset: '0', opacity: '0' })
    const p = POMERAJ[r]
    if (p.stopala) {
      const img = document.createElement('img')
      Object.assign(img, { src: `${klipovi}${p.stopala.src}`, alt: '' })
      Object.assign(img.style, PUNO)
      sloj.append(img)
      stopala.push([img, p.stopala])
    }
    const v = document.createElement('video')
    Object.assign(v, { src: `${klipovi}${r}.webm`, muted: true, loop: true, playsInline: true, preload: r === 'miruje' ? 'auto' : 'metadata' })
    Object.assign(v.style, PUNO, { width: `${SIRINA}px`, height: `${VISINA}px` })
    if (p.bezStopala) v.style.maskImage = v.style.webkitMaskImage = MEKO_DNO
    sloj.append(v)
    sloj.setAttribute('aria-hidden', 'true')
    okvir.append(sloj)
    videi[r] = v
    slojevi[r] = sloj
  }
  const rasporedi = () => {
    const k = okvir.clientWidth / PROZOR.w
    for (const r of Object.keys(videi) as Radnja[]) {
      const p = POMERAJ[r]
      videi[r].style.transform = `scale(${k}) translate(${p.x - PROZOR.x}px, ${p.y - PROZOR.y}px) scale(${p.s})`
    }
    for (const [img, s] of stopala) img.style.transform = `scale(${k}) translate(${s.x - PROZOR.x}px, ${s.y - PROZOR.y}px)`
  }
  rasporedi()
  const posmatrac = new ResizeObserver(rasporedi)
  posmatrac.observe(okvir)
  // ostali klipovi se učitaju kad se prvi prikaže, da miš ne čeka na 3 MB pre prvog kadra
  videi.miruje.addEventListener('playing', () => { for (const v of Object.values(videi)) v.preload = 'auto' }, { once: true })

  // Čist rez umesto pretapanja: pri pretapanju se dve različite poze vide preko sebe (dva miša).
  // Novi klip postaje vidljiv tek kad je njegov prvi kadar nacrtan, i tog trenutka stari nestaje.
  let tekuci: Radnja | null = null
  let prikazan: Radnja | null = null
  const odjavi = mozak.naIzlaz(({ radnja }) => {
    if (radnja === tekuci) return
    tekuci = radnja
    const novi = videi[radnja]
    const prikazi = () => {
      if (tekuci !== radnja) return // u međuvremenu je izabrana druga radnja
      slojevi[radnja].style.opacity = '1'
      if (prikazan && prikazan !== radnja) { slojevi[prikazan].style.opacity = '0'; videi[prikazan].pause() }
      prikazan = radnja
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
      for (const v of Object.values(videi)) v.pause()
      for (const s of Object.values(slojevi)) s.remove()
    },
  }
}
