import Stripe from 'stripe'
import { supabaseAdmin } from '../../lib/supabaseClient'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2022-11-15' })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method not allowed')
  const { cart, email } = req.body
  if (!cart || cart.length === 0) return res.status(400).json({ error: 'Panier vide' })

  try {
    const line_items = cart.map(item => ({
      price_data: {
        currency: 'cad',
        product_data: { name: item.name, images: [item.image] },
        unit_amount: Math.round(item.price * 100)
      },
      quantity: item.qty || 1
    }))

    // Create a provisional order in Supabase with status 'pending'
    const { data: orderData, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert([{
        email,
        items: cart,
        amount: cart.reduce((s, i) => s + i.price * (i.qty||1), 0),
        status: 'pending'
      }]).select().single()

    if (orderError) {
      console.error('Order insert error', orderError)
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      customer_email: email,
      metadata: { order_id: orderData ? orderData.id : '' },
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/cart`
    })

    return res.status(200).json({ url: session.url })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Erreur' })
  }
}
