import { useEffect, useState } from 'react'

export default function Success() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('session_id')
    if (id) setSession(id)
  }, [])

  return (
    <main className='min-h-screen p-8'>
      <div className='bg-white p-6 rounded shadow max-w-2xl'>
        <h1 className='text-2xl font-bold'>Merci pour ta commande !</h1>
        <p className='mt-2'>Ton paiement est confirmé. ID de session: {session}</p>
        <p className='mt-4'>Nous t'avons envoyé un email (simulation).</p>
      </div>
    </main>
  )
}
