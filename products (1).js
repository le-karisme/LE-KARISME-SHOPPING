import { supabaseAdmin } from '../../../lib/supabaseClient'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { data, error } = await supabaseAdmin.from('products').select('*').order('created_at', {ascending:false})
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json(data)
  }

  if (req.method === 'POST') {
    const { name, price, stock, image, description } = req.body
    const { data, error } = await supabaseAdmin.from('products').insert([{ name, price, stock, image, description }])
    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json(data[0])
  }

  return res.status(405).end('Method not allowed')
}
