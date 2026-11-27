// Telo miša: video klipovi (Seedance) umesto Rive kostiju, pa se ruke ne lome i izrazi su pravi pokret.
// Svaka radnja je jedan klip u petlji koji počinje i završava se istom pozom; mozak bira radnju, telo seče na novi klip.
// Klip je običan H.264 dvostruke visine (gore boja, dole providnost); WebGL ih spaja u providnog miša.
// Tako radi svuda, i u Safariju/iOS-u, koji ne crta providnost WebM klipa.
// Klipovi su kadrirani malo različito, pa svaki ima korekciju (POMERAJ) u odnosu na "miruje".
import type { Mozak, Radnja } from './mozak.ts'

const SIRINA = 560, VISINA = 752 // dimenzije jedne polovine klipa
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
const MEKO_DNO = 70 / VISINA // deo visine klipa na dnu koji meko nestaje (bezStopala)

const VS = `attribute vec2 p; attribute vec2 t; varying vec2 v; void main() { v = t; gl_Position = vec4(p, 0.0, 1.0); }`
// boja iz gornje polovine, providnost iz donje; izlaz je premultiplied (podrazumevano za WebGL platno)
const FS = `precision mediump float; varying vec2 v; uniform sampler2D k; uniform float dno;
void main() {
  vec3 c = texture2D(k, vec2(v.x, v.y * 0.5)).rgb;
  float a = texture2D(k, vec2(v.x, 0.5 + v.y * 0.5)).r * (1.0 - smoothstep(1.0 - dno, 1.0, v.y));
  gl_FragColor = vec4(c * a, a);
}`

// Širinu okvira daje aplikacija (CSS ili opcija sirina); visina ide iz odnosa prozora.
// miran: bez pokreta (prefers-reduced-motion) — miš stoji na prvom kadru izabrane radnje.
export function napraviTelo(okvir: HTMLElement, mozak: Mozak, { klipovi = '/klipovi/', sirina, miran = false }: { klipovi?: string; sirina?: number; miran?: boolean } = {}) {
  Object.assign(okvir.style, { position: 'relative', overflow: 'hidden', aspectRatio: `${PROZOR.w} / ${PROZOR.h}` })
  if (sirina) okvir.style.width = `${sirina}px`
  const puno = { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%' }

  // trake sa stopalima su obične slike ispod platna (platno je providno gde nema miša)
  const stopala = {} as Partial<Record<Radnja, HTMLImageElement>>
  for (const r of Object.keys(POMERAJ) as Radnja[]) {
    const s = POMERAJ[r].stopala
    if (!s) continue
    const img = document.createElement('img')
    Object.assign(img, { src: `${klipovi}${s.src}`, alt: '' })
    Object.assign(img.style, {
      position: 'absolute', display: 'none', left: `${((s.x - PROZOR.x) / PROZOR.w) * 100}%`, top: `${((s.y - PROZOR.y) / PROZOR.h) * 100}%`,
    })
    img.onload = () => { img.style.width = `${(img.naturalWidth / PROZOR.w) * 100}%` }
    okvir.append(img)
    stopala[r] = img
  }
  const platno = document.createElement('canvas')
  Object.assign(platno.style, puno)
  platno.setAttribute('aria-hidden', 'true')
  okvir.append(platno)

  // klipovi se ne prikazuju sami (crta ih WebGL), ali moraju biti u stranici da ih iOS dekodira
  const videi = {} as Record<Radnja, HTMLVideoElement>
  for (const r of Object.keys(POMERAJ) as Radnja[]) {
    const v = document.createElement('video')
    Object.assign(v, { src: `${klipovi}${r}.mp4`, muted: true, loop: true, playsInline: true, preload: r === 'miruje' ? 'auto' : 'metadata' })
    v.setAttribute('aria-hidden', 'true')
    Object.assign(v.style, { position: 'absolute', width: '1px', height: '1px', opacity: '0', pointerEvents: 'none' })
    okvir.append(v)
    videi[r] = v
  }
  // ostali klipovi se učitaju kad se prvi prikaže, da miš ne čeka na sve pre prvog kadra
  videi.miruje.addEventListener('playing', () => { for (const v of Object.values(videi)) v.preload = 'auto' }, { once: true })

  const gl = platno.getContext('webgl', { premultipliedAlpha: true, alpha: true })
  // shortcut: bez WebGL-a (vrlo retko) miš se ne vidi; dodati običnu sliku kao rezervu ako se to ikad prijavi
  const crtac = gl && napraviCrtac(gl)

  let aktivan: Radnja | null = null
  let tekuci: Radnja | null = null
  let okvirId = 0
  const crtaj = () => {
    okvirId = requestAnimationFrame(crtaj)
    if (!crtac || !aktivan) return
    const v = videi[aktivan]
    if (v.readyState < 2) return
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const w = Math.round(okvir.clientWidth * dpr), h = Math.round(okvir.clientHeight * dpr)
    if (platno.width !== w || platno.height !== h) { platno.width = w; platno.height = h }
    crtac(v, POMERAJ[aktivan])
  }
  okvirId = requestAnimationFrame(crtaj)

  // Čist rez umesto pretapanja: pri pretapanju se dve različite poze vide preko sebe (dva miša).
  // Novi klip postaje aktivan tek kad je njegov prvi kadar spreman, i tog trenutka stari staje.
  const odjavi = mozak.naIzlaz(({ radnja }) => {
    if (radnja === tekuci) return
    tekuci = radnja
    const novi = videi[radnja]
    const prikazi = () => {
      if (tekuci !== radnja) return // u međuvremenu je izabrana druga radnja
      if (aktivan && aktivan !== radnja) videi[aktivan].pause()
      for (const [r, img] of Object.entries(stopala)) img!.style.display = r === radnja ? 'block' : 'none'
      aktivan = radnja
      if (miran) novi.pause()
    }
    novi.currentTime = 0
    if ('requestVideoFrameCallback' in novi) novi.requestVideoFrameCallback(prikazi)
    else (novi as HTMLVideoElement).addEventListener('playing', prikazi, { once: true })
    novi.play().catch(prikazi) // autoplay sme da padne (npr. ušteda baterije); tada ostaje prvi kadar
  })

  return {
    unisti() {
      odjavi()
      cancelAnimationFrame(okvirId)
      for (const v of Object.values(videi)) { v.pause(); v.removeAttribute('src'); v.load(); v.remove() }
      platno.remove()
      for (const img of Object.values(stopala)) img!.remove()
    },
  }
}

// WebGL: jedan pravougaonik sa teksturom klipa, postavljen po POMERAJ-u unutar PROZOR-a
function napraviCrtac(gl: WebGLRenderingContext) {
  const sejder = (tip: number, kod: string) => { const s = gl.createShader(tip)!; gl.shaderSource(s, kod); gl.compileShader(s); return s }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sejder(gl.VERTEX_SHADER, VS))
  gl.attachShader(prog, sejder(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const tacke = gl.createBuffer()
  const uv = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, uv)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  const aT = gl.getAttribLocation(prog, 't')
  gl.enableVertexAttribArray(aT)
  gl.vertexAttribPointer(aT, 2, gl.FLOAT, false, 0, 0)
  const aP = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(aP)
  const uDno = gl.getUniformLocation(prog, 'dno')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  return (v: HTMLVideoElement, p: Pomeraj) => {
    // ugao klipa u koordinatama "miruje" → koordinate platna (-1..1, y nagore)
    const x = (px: number) => ((px - PROZOR.x) / PROZOR.w) * 2 - 1
    const y = (py: number) => 1 - ((py - PROZOR.y) / PROZOR.h) * 2
    const x0 = x(p.x), x1 = x(p.x + SIRINA * p.s), y0 = y(p.y), y1 = y(p.y + VISINA * p.s)
    gl.bindBuffer(gl.ARRAY_BUFFER, tacke)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x0, y0, x1, y0, x0, y1, x1, y1]), gl.DYNAMIC_DRAW)
    gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0)
    gl.uniform1f(uDno, p.bezStopala ? MEKO_DNO : 0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
