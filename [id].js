import { supabaseAdmin } from '../../../lib/supabaseClient'

export default async function handler(req, res) {
  const { id } = req.query
  if (req.method === 'PUT') {
    const { name, price, stock, image, description } = req.body
    const { data, error } = await supabaseAdmin.from('products').update({ name, price, stock, image, description }).eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json(data[0])
  }

  if (req.method === 'DELETE') {
    const { error } = await supabaseAdmin.from('products').delete().eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ success: true })
  }

  return res.status(405).end('Method not allowed')
}
