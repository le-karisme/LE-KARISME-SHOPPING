import { supabaseAdmin } from '../../lib/supabaseClient'
import bcrypt from 'bcryptjs'

export default async function handler(req, res) {
  const secret = process.env.ADMIN_PASSWORD
  if (!secret) return res.status(500).json({ error: 'ADMIN_PASSWORD not set' })
  if (req.method !== 'POST') return res.status(405).end('Method not allowed')
  const bodySecret = req.headers['x-admin-secret'] || req.body.secret
  if (bodySecret !== secret) return res.status(401).json({ error: 'Unauthorized' })

  const { name, email, password } = req.body
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' })

  const hash = bcrypt.hashSync(password, 10)
  const { data, error } = await supabaseAdmin.from('admins').insert([{ name, email, password: hash }])
  if (error) return res.status(500).json({ error: error.message })
  return res.status(201).json({ admin: data[0] })
}
