import { useState, useEffect } from 'react'
import ProductCard from '../components/ProductCard'
import { useRouter } from 'next/router'

export default function Home() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const router = useRouter()

  useEffect(() => { fetchProducts(); const c = localStorage.getItem('lk_cart'); setCart(c ? JSON.parse(c) : []) }, [])

  async function fetchProducts() {
    const res = await fetch('/api/products')
    const data = await res.json()
    setProducts(data || [])
  }

  useEffect(() => { localStorage.setItem('lk_cart', JSON.stringify(cart)) }, [cart])

  function addToCart(prod) {
    setCart(prev => {
      const ex = prev.find(x => x.id === prod.id)
      if (ex) return prev.map(x => x.id === prod.id ? { ...x, qty: x.qty + 1 } : x)
      return [...prev, { ...prod, qty: 1 }]
    })
  }

  function removeFromCart(id) { setCart(prev => prev.filter(x => x.id !== id)) }

  const total = cart.reduce((s, i) => s + i.price * (i.qty||1), 0).toFixed(2)

  return (
    <main className='min-h-screen bg-gray-100 p-8'>
      <header className='flex items-center justify-between mb-8'>
        <div>
          <h1 className='text-3xl font-bold'>⚙️ Le Karisme Business</h1>
          <p className='text-sm text-gray-600'>Chaussures, habits et accessoires mixtes</p>
        </div>
        <div>
          <strong>{cart.length}</strong> article(s)
        </div>
      </header>

      <section className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
        {products.map(p => <ProductCard key={p.id} product={p} onAdd={() => addToCart(p)} />)}
      </section>

      <aside className='fixed right-6 bottom-6 bg-white p-4 rounded-lg shadow'>
        <h3 className='font-semibold'>Panier</h3>
        {cart.length === 0 ? <p>Vide</p> : (
          <>
            {cart.map(i => (
              <div key={i.id} className='flex gap-2 items-center'>
                <img src={i.image} alt={i.name} className='w-12 h-10 object-cover rounded' />
                <div className='flex-1'>
                  <div className='text-sm'>{i.name}</div>
                  <div className='text-xs text-gray-500'>{(i.price).toFixed(2)} $ x {i.qty}</div>
                </div>
                <button onClick={() => removeFromCart(i.id)} className='text-xs px-2 py-1 border rounded'>Suppr</button>
              </div>
            ))}
            <div className='mt-2 font-bold'>Total: {total} $</div>
            <div className='mt-2'>
              <button onClick={() => { localStorage.setItem('lk_cart', JSON.stringify(cart)); router.push('/checkout') }} className='px-3 py-2 rounded bg-black text-white'>Payer</button>
            </div>
          </>
        )}
      </aside>
    </main>
)
