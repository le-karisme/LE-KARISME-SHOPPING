import { useState, useEffect } from 'react'

export default function Checkout() {
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')

  useEffect(() => {
    const c = localStorage.getItem('lk_cart')
    setCart(c ? JSON.parse(c) : [])
  }, [])

  const total = cart.reduce((s, i) => s + i.price * (i.qty||1), 0).toFixed(2)

  async function handleCheckout(e) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart, email })
    })
    const data = await res.json()
    if (data.url) {
      window.location = data.url
    } else {
      alert('Erreur lors de la création de la session')
    }
    setLoading(false)
  }

  if (cart.length === 0) return <div className='p-8'>Ton panier est vide.</div>

  return (
    <main className='min-h-screen p-8'>
      <h1 className='text-2xl font-bold mb-4'>Checkout</h1>
      <div className='bg-white p-6 rounded shadow max-w-2xl'>
        <div className='mb-4'>Total: <strong>{total} $</strong></div>
        <form onSubmit={handleCheckout} className='flex flex-col gap-3'>
          <input required type='email' placeholder='Email' value={email} onChange={e => setEmail(e.target.value)} className='p-2 border rounded' />
          <button disabled={loading} className='px-4 py-2 bg-black text-white rounded'>{loading ? 'Chargement...' : 'Payer avec Stripe'}</button>
        </form>
      </div>
    </main>
  )
}
