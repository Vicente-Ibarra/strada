import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import './index.css'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

const WHATSAPP = '56912345678' // cambia por tu número (569 + número, sin +)
const INSTAGRAM_USER = 'sstrada_cl'
const CATEGORIAS = ['TODO', 'POLERAS', 'POLERONES', 'GORROS', 'CONJUNTOS']
const TALLAS = ['S', 'M', 'L', 'XL']
const DIAS_NUEVO = 7

const Sparkle = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0L9.6 6.4L16 8L9.6 9.6L8 16L6.4 9.6L0 8L6.4 6.4L8 0Z" />
  </svg>
)

const InstagramIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)

const esNuevo = (fecha) =>
  fecha && (Date.now() - new Date(fecha + 'T00:00:00').getTime()) / 86400000 <= DIAS_NUEVO

const fechaCorta = (fecha) => (fecha ? fecha.split('-').reverse().slice(0, 2).join('/') : '')

export default function App() {
  const [productos, setProductos] = useState([])
  const [estado, setEstado] = useState('Cargando...')
  const [categoria, setCategoria] = useState('TODO')
  const [talla, setTalla] = useState(null)

  useEffect(() => {
    supabase
      .from('productos')
      .select('*')
      .order('fecha_ingreso', { ascending: false })
      .then(({ data, error }) => {
        if (error) return setEstado('No se pudo cargar el catálogo')
        setProductos(data)
        setEstado('')
      })
  }, [])

  const visibles = productos
    .filter(
      (p) =>
        (categoria === 'TODO' || (p.categoria || '').toUpperCase() === categoria) &&
        (!talla || (p.talla || '').toUpperCase() === talla)
    )
    .sort((a, b) => (a.stock <= 0) - (b.stock <= 0))

  return (
    <div className="app">
      <header className="header">
        <div className="header-left"><Sparkle /><span className="label hide-mobile">DROP</span></div>
        <a href="#top" className="logo" aria-label="Strada inicio">
          <img
            src="/logo.png"
            alt="STRADA"
            onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextSibling.style.display = 'block' }}
          />
          <span className="logo-text" style={{ display: 'none' }}>STRADA</span>
        </a>
        <a className="icon-btn" href={`https://instagram.com/${INSTAGRAM_USER}`} target="_blank" rel="noreferrer" aria-label="Instagram de Strada">
          <InstagramIcon />
        </a>
      </header>

      <main id="top" className="main">
        <section className="filters">
          <nav className="chips" aria-label="Categorías">
            {CATEGORIAS.map((c) => (
              <button key={c} className={`chip ${categoria === c ? 'on' : ''}`} onClick={() => setCategoria(c)} aria-pressed={categoria === c}>
                {c}
              </button>
            ))}
          </nav>
          <div className="filters-row">
            <div className="chips small" role="group" aria-label="Filtrar por talla">
              <span className="label">TALLA:</span>
              {TALLAS.map((t) => (
                <button key={t} className={`chip sq ${talla === t ? 'on' : ''}`} onClick={() => setTalla(talla === t ? null : t)} aria-pressed={talla === t}>
                  {t}
                </button>
              ))}
            </div>
            <div className="count"><Sparkle size={10} /><span>{visibles.length} {visibles.length === 1 ? 'PRENDA' : 'PRENDAS'}</span></div>
          </div>
        </section>

        {estado && <p className="estado">{estado}</p>}

        <section className="grid">
          {visibles.map((p) => {
            const agotado = p.stock <= 0
            const nuevo = !agotado && esNuevo(p.fecha_ingreso)
            const msg = `Hola Strada, quiero pedir ${p.nombre}${p.talla ? ` (Talla ${p.talla})` : ''}`
            return (
              <article key={p.id} className={`card ${agotado ? 'sold' : ''}`}>
                <div className="photo">
                  {nuevo && <span className="badge"><Sparkle size={10} />NUEVO</span>}
                  {p.foto && <img src={p.foto} alt={p.nombre} loading="lazy" />}
                  {agotado && <div className="sold-overlay"><span className="badge big">AGOTADO</span></div>}
                </div>
                <div className="info">
                  <div className="title-row">
                    <h2>{p.nombre}</h2>
                    {p.talla && <span className="size-tag">{p.talla}</span>}
                  </div>
                  <p className="price">${p.precio.toLocaleString('es-CL')}</p>
                  <div className="meta">
                    {p.fecha_ingreso && <span>LLEGADA: {fechaCorta(p.fecha_ingreso)}</span>}
                    <span>{p.stock} {p.stock === 1 ? 'UNIDAD' : 'UNIDADES'}</span>
                  </div>
                  {agotado ? (
                    <button className="btn" disabled>AGOTADO</button>
                  ) : (
                    <a className="btn primary" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">
                      PEDIR POR WHATSAPP
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </section>

        {!estado && visibles.length === 0 && (
          <div className="vacio">
            <p>NO HAY PRENDAS CON ESTE FILTRO</p>
            <button className="btn primary" onClick={() => { setCategoria('TODO'); setTalla(null) }}>VER TODO</button>
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="footer-brand"><Sparkle /><span className="label">STRADA · SANTIAGO, CHILE</span><Sparkle /></div>
        <a className="btn outline" href={`https://instagram.com/${INSTAGRAM_USER}`} target="_blank" rel="noreferrer">
          <InstagramIcon /> INSTAGRAM @{INSTAGRAM_USER.toUpperCase()}
        </a>
      </footer>
    </div>
  )
}
