import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
const WHATSAPP = '56912345678' // cambia por tu número

export default function App() {
  const [productos, setProductos] = useState([])
  const [estado, setEstado] = useState('Cargando...')

  useEffect(() => {
    supabase
      .from('productos')
      .select('*')
      .order('fecha_ingreso', { ascending: false })
      .then(({ data, error }) => {
        if (error) return setEstado('Error: ' + error.message)
        setProductos(data)
        setEstado(data.length ? '' : 'Pronto habrá productos')
      })
  }, [])

  return (
    <main>
      <h1>Strada</h1>
      <p>{estado}</p>
      {productos.map((p) => (
        <article key={p.id}>
          {p.foto && <img src={p.foto} alt={p.nombre} width="250" />}
          <h2>{p.nombre}</h2>
          <p>Talla {p.talla} · ${p.precio.toLocaleString('es-CL')}</p>
          <p>Ingresó: {p.fecha_ingreso?.split('-').reverse().join('-')}</p>
          {p.stock > 0 ? (
            <a
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hola, me interesa: ${p.nombre} talla ${p.talla}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              Pedir por WhatsApp (quedan {p.stock})
            </a>
          ) : (
            <strong>Agotado</strong>
          )}
        </article>
      ))}
    </main>
  )
}