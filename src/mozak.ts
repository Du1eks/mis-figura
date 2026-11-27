// Mozak miša: prima događaje iz aplikacije i odlučuje šta telo radi. Bez Reacta i bez DOM-a, pa se testira u Node-u.
// Izlaz je radnja (koji klip telo pušta) i opciona rečenica iz AI utičnice. Treptaj i sitni pokreti su već u klipovima.
// Prioritet: kratka reakcija > jede > kuva > slavi > ljut > spava > osnovna (miruje, ili mućka u Laboratoriji).

export type Radnja = 'miruje' | 'mase' | 'jede' | 'slavi' | 'ljut' | 'spava' | 'mucka' | 'kuva' | 'gotovo'
export type Dogadjaj = 'upisano' | 'novUnos' | 'greska' | 'klik' | 'sastojak' | 'gotovo'
export type Stanje = { unosi: boolean; kuva: boolean; cilj: boolean; gladan: boolean; noc: boolean; lab: boolean }
export type Izlaz = { radnja: Radnja; recenica: string }
export type Misao = { recenica: string; emocija?: Radnja }
export type Misli = (kontekst: { dogadjaj: Dogadjaj; stanje: Stanje }) => Promise<Misao>

// Koliko traje kratka reakcija na događaj (ms); KLIP = jedan prolaz video klipa, da se pokret ne preseče na pola
const KLIP = 4000
const REAKCIJE: Record<Dogadjaj, [Radnja, number]> = {
  upisano: ['slavi', KLIP],
  novUnos: ['jede', KLIP],
  greska: ['ljut', KLIP],
  klik: ['mase', KLIP],
  sastojak: ['kuva', 2000],
  gotovo: ['gotovo', KLIP],
}
const MISLI_ROK = 4000 // ms; AI koji kasni se ignoriše, miš ne čeka
const RECENICA_TRAJE = 4000

export function napraviMozak({ misli }: { misli?: Misli } = {}) {
  const stanje: Stanje = { unosi: false, kuva: false, cilj: false, gladan: false, noc: false, lab: false }
  let kratko: { radnja: Radnja; tajmer: ReturnType<typeof setTimeout> } | null = null
  let recenica = ''
  let tRecenica: ReturnType<typeof setTimeout> | undefined
  const slusaoci = new Set<(i: Izlaz) => void>()
  const tajmeri = new Set<ReturnType<typeof setTimeout>>()
  let zivo = true

  const posle = (ms: number, f: () => void) => {
    const t = setTimeout(() => { tajmeri.delete(t); if (zivo) f() }, ms)
    tajmeri.add(t)
    return t
  }

  function radnja(): Radnja {
    if (kratko) return kratko.radnja
    if (stanje.unosi) return 'jede'
    if (stanje.kuva) return 'kuva'
    if (stanje.cilj) return 'slavi'
    if (stanje.gladan) return 'ljut'
    if (stanje.noc) return 'spava'
    return stanje.lab ? 'mucka' : 'miruje'
  }

  let prosli = ''
  function objavi() {
    const izlaz: Izlaz = { radnja: radnja(), recenica }
    const kljuc = JSON.stringify(izlaz)
    if (kljuc === prosli) return
    prosli = kljuc
    for (const s of slusaoci) s(izlaz)
  }

  function reaguj(r: Radnja, ms: number) {
    if (kratko) clearTimeout(kratko.tajmer)
    kratko = { radnja: r, tajmer: posle(ms, () => { kratko = null; objavi() }) }
    objavi()
  }

  function reci(tekst: string) {
    recenica = tekst
    clearTimeout(tRecenica)
    tRecenica = posle(RECENICA_TRAJE, () => { recenica = ''; objavi() })
    objavi()
  }

  return {
    javi(d: Dogadjaj) {
      const [r, ms] = REAKCIJE[d]
      reaguj(r, ms)
      if (!misli) return
      // AI utičnica: odgovor sme da zakasni ili pukne, miš je već reagovao po pravilima
      const rok = new Promise<null>((ok) => posle(MISLI_ROK, () => ok(null)))
      Promise.race([misli({ dogadjaj: d, stanje: { ...stanje } }), rok])
        .then((m) => {
          if (!m || !zivo) return
          if (m.emocija && m.emocija in RADNJE_SKUP) reaguj(m.emocija, ms)
          if (m.recenica) reci(m.recenica)
        })
        .catch(() => {})
    },
    postavi(delta: Partial<Stanje>) {
      Object.assign(stanje, delta)
      objavi()
    },
    naIzlaz(cb: (i: Izlaz) => void) {
      slusaoci.add(cb)
      cb({ radnja: radnja(), recenica })
      return () => { slusaoci.delete(cb) }
    },
    unisti() {
      zivo = false
      for (const t of tajmeri) clearTimeout(t)
      tajmeri.clear()
      slusaoci.clear()
    },
  }
}

const RADNJE_SKUP: Record<Radnja, true> = { miruje: true, mase: true, jede: true, slavi: true, ljut: true, spava: true, mucka: true, kuva: true, gotovo: true }

export type Mozak = ReturnType<typeof napraviMozak>
