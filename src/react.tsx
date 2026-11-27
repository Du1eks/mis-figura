// React omotač oko tela: aplikacija drži mozak (da mu javlja događaje), komponenta samo crta miša.
// Mozak napraviti u useEffect (ne useMemo), da ga StrictMode ne uništi:  <MisFigura mozak={mozak} onClick={() => mozak.javi('klik')} />
import { useEffect, useRef } from 'react'
import type { Mozak } from './mozak.ts'
import { napraviTelo } from './telo.ts'

export function MisFigura({ mozak, sirina, klipovi, miran, className, onClick }: {
  mozak: Mozak
  sirina?: number // px; bez nje širinu daje CSS (className), visina ide sama iz odnosa
  klipovi?: string // URL foldera sa klipovima (podrazumevano /klipovi/)
  miran?: boolean // bez pokreta: miš stoji na prvom kadru radnje (prefers-reduced-motion)
  className?: string
  onClick?: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const telo = napraviTelo(ref.current!, mozak, { sirina, klipovi, miran })
    return () => telo.unisti()
  }, [mozak, sirina, klipovi, miran])
  return <div ref={ref} className={className} onClick={onClick} role={onClick ? 'button' : undefined} aria-label="Miš" />
}
