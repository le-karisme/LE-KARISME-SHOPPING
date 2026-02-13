import Stripe from 'stripe'
import { buffer } from 'micro'
import { supabaseAdmin } from '../../../lib/supabaseClient'

export const config = { api: { bodyParser: false } }

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2022-11-15' })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method not allowed')
  const sig = req.headers['stripe-signature']
  const buf = await buffer(req)
  let event
  try {
    event = stripe.webhooks.constructEvent(buf.toString(), sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const order_id = session.metadata.order_id

    // Update order to 'paid' and decrement stock per item
    try {
      if (order_id) {
        await supabaseAdmin.from('orders').update({ status: 'paid', stripe_session_id: session.id }).eq('id', order_id)
      }
      // Optionally decrement stock based on order items (if stored)
      // Here we fetch order to know items
      if (order_id) {
        const { data: order } = await supabaseAdmin.from('orders').select('*').eq('id', order_id).single()
        if (order && order.items) {
          for (const it of order.items) {
            await supabaseAdmin.from('products').update({ stock: supabaseAdmin.raw('stock - ?', [it.qty || 1]) }).eq('id', it.id).limit(1)
          }
        }
      }
    } catch (e) {
      console.error('Error updating order/stock', e)
    }
  }

  res.status(200).json({ received: true })
}
