// Probni sajt za miša: dugmad šalju događaje i stanja mozgu, a telo samo prikazuje ono što mozak izabere.
import { napraviMozak, type Dogadjaj, type Stanje } from './mozak.ts'
import { napraviTelo } from './telo.ts'

const DOGADJAJI: Dogadjaj[] = ['klik', 'upisano', 'novUnos', 'greska', 'sastojak', 'gotovo']
const STANJA: (keyof Stanje)[] = ['unosi', 'kuva', 'cilj', 'gladan', 'noc', 'lab']

const koren = document.getElementById('igraliste')!
koren.innerHTML = `
  <h1>Miš sa mozgom</h1>
  <div id="mis" style="cursor:pointer;width:436px"></div>
  <p id="dogadjaji">Događaj: </p>
  <p id="stanja">Stanje: </p>
  <p><code id="izlaz"></code></p>`
const misEl = document.getElementById('mis')!

const mozak = napraviMozak()
napraviTelo(misEl, mozak)
misEl.onclick = () => mozak.javi('klik')

for (const d of DOGADJAJI) {
  const b = document.createElement('button')
  b.textContent = d
  b.onclick = () => mozak.javi(d)
  document.getElementById('dogadjaji')!.append(b, ' ')
}
for (const s of STANJA) {
  const l = document.createElement('label')
  l.innerHTML = `<input type="checkbox"> ${s} `
  l.querySelector('input')!.onchange = (e) => mozak.postavi({ [s]: (e.target as HTMLInputElement).checked })
  document.getElementById('stanja')!.append(l)
}
mozak.naIzlaz((i) => { document.getElementById('izlaz')!.textContent = JSON.stringify(i) })
