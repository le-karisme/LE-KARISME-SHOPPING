import { useState, useEffect } from 'react'
import { useSession, signIn, signOut } from 'next-auth/react'

export default function Admin() {
  const { data: session } = useSession()
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ name: '', price: 0, stock: 1, image: '', description: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => { fetchProducts() }, [])

  async function fetchProducts() {
    const res = await fetch('/api/products')
    const data = await res.json()
    setProducts(data || [])
  }

  async function addProduct(e) {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    setForm({ name: '', price: 0, stock: 1, image: '', description: '' })
    await fetchProducts()
    setLoading(false)
  }

  async function del(id) {
    if (!confirm('Supprimer ?')) return
    await fetch('/api/products/' + id, { method: 'DELETE' })
    await fetchProducts()
  }

  if (!session) {
    return (
      <main className='p-8'>
        <h1 className='text-2xl font-bold mb-4'>Admin - connexion</h1>
        <button onClick={() => signIn()} className='px-3 py-2 bg-black text-white rounded'>Se connecter</button>
      </main>
    )
  }

  return (
    <main className='p-8'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-2xl font-bold'>Espace Admin</h1>
        <div>
          <span className='mr-4'>Connecté en tant que {session.user.email}</span>
          <button onClick={() => signOut()} className='px-3 py-1 border rounded'>Se déconnecter</button>
        </div>
      </div>

      <section className='mb-6'>
        <h2 className='font-semibold mb-2'>Ajouter un produit</h2>
        <form onSubmit={addProduct} className='flex gap-2'>
          <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder='Nom' className='p-2 border rounded' />
          <input required value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder='Prix' type='number' className='p-2 border rounded' />
          <input required value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} placeholder='Stock' type='number' className='p-2 border rounded' />
          <input value={form.image} onChange={e => setForm({...form, image: e.target.value})} placeholder='Image URL (opt)' className='p-2 border rounded' />
          <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder='Description (opt)' className='p-2 border rounded' />
          <button disabled={loading} className='px-3 py-2 bg-black text-white rounded'>{loading ? '...' : 'Ajouter'}</button>
        </form>
      </section>

      <section>
        <h2 className='font-semibold mb-2'>Produits</h2>
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4'>
          {products.map(p => (
            <div key={p.id} className='bg-white p-3 rounded shadow'>
              <img src={p.image} className='h-32 w-full object-cover mb-2' />
              <div className='font-semibold'>{p.name}</div>
              <div className='text-sm'>{p.price} $ — stock: {p.stock}</div>
              <button onClick={() => del(p.id)} className='mt-2 px-2 py-1 border rounded'>Supprimer</button>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
