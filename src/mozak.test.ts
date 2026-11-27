// Testovi mozga sa lažnim satom (node:test mock.timers). Pokretanje: npm test
import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { napraviMozak, type Izlaz } from './mozak.ts'

function sa(mozakOpcije: Parameters<typeof napraviMozak>[0] = {}) {
  mock.timers.enable({ apis: ['setTimeout'] })
  const m = napraviMozak(mozakOpcije)
  let poslednji!: Izlaz
  m.naIzlaz((i) => { poslednji = i })
  return { m, sad: () => poslednji, kraj: () => { m.unisti(); mock.timers.reset() } }
}
const tik = (ms: number) => mock.timers.tick(ms)
const mikro = () => new Promise((r) => setImmediate(r))

test('prioritet stanja: jede > kuva > slavi > ljut > spava > miruje', () => {
  const { m, sad, kraj } = sa()
  assert.equal(sad().radnja, 'miruje')
  m.postavi({ noc: true }); assert.equal(sad().radnja, 'spava')
  m.postavi({ gladan: true }); assert.equal(sad().radnja, 'ljut')
  m.postavi({ cilj: true }); assert.equal(sad().radnja, 'slavi')
  m.postavi({ kuva: true }); assert.equal(sad().radnja, 'kuva')
  m.postavi({ unosi: true }); assert.equal(sad().radnja, 'jede')
  kraj()
})

test('Laboratorija: osnovna radnja je mućka', () => {
  const { m, sad, kraj } = sa()
  m.postavi({ lab: true }); assert.equal(sad().radnja, 'mucka')
  kraj()
})

test('kratka reakcija traje pa se vraća na stanje, i pobeđuje jedenje', () => {
  const { m, sad, kraj } = sa()
  m.postavi({ unosi: true })
  m.javi('klik'); assert.equal(sad().radnja, 'mase')
  tik(3999); assert.equal(sad().radnja, 'mase')
  tik(1); assert.equal(sad().radnja, 'jede')
  kraj()
})

test('nova reakcija produžava i menja staru', () => {
  const { m, sad, kraj } = sa()
  m.javi('greska'); tik(3000)
  m.javi('upisano'); assert.equal(sad().radnja, 'slavi')
  tik(3900); assert.equal(sad().radnja, 'slavi') // stari tajmer greške ne sme da je ugasi
  tik(100); assert.equal(sad().radnja, 'miruje')
  kraj()
})

test('radi bez AI utičnice i kad ona pukne ili kasni', async () => {
  const puca = sa({ misli: () => Promise.reject(new Error('nema mreže')) })
  puca.m.javi('klik'); await mikro()
  assert.equal(puca.sad().radnja, 'mase'); assert.equal(puca.sad().recenica, '')
  puca.kraj()

  const kasni = sa({ misli: () => new Promise(() => {}) })
  kasni.m.javi('klik'); tik(5000); await mikro()
  assert.equal(kasni.sad().radnja, 'miruje'); assert.equal(kasni.sad().recenica, '')
  kasni.kraj()
})

test('AI odgovor daje rečenicu i emociju', async () => {
  const { m, sad, kraj } = sa({ misli: async () => ({ recenica: 'Mmm, sir!', emocija: 'slavi' }) })
  m.javi('novUnos'); await mikro()
  assert.equal(sad().recenica, 'Mmm, sir!'); assert.equal(sad().radnja, 'slavi')
  tik(4000); assert.equal(sad().recenica, '')
  kraj()
})

test('unisti gasi tajmere i slušaoce', () => {
  const { m, kraj } = sa()
  let poziva = 0
  m.naIzlaz(() => poziva++)
  m.unisti(); tik(60000)
  assert.equal(poziva, 1) // samo početni poziv iz naIzlaz
  kraj()
})
