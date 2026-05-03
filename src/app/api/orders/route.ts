import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createOrder } from '@/lib/razorpay'
import { z } from 'zod'

const schema = z.object({
  product_id: z.string().uuid(),
  creator_id: z.string().uuid(),
  buyer_name: z.string().min(1),
  buyer_email: z.string().email(),
  buyer_phone: z.string().optional(),
})

export async function POST(req: Request) {
  const body = schema.safeParse(await req.json())
  if (!body.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

  const { product_id, creator_id, buyer_name, buyer_email, buyer_phone } = body.data
  const supabase = await createServiceClient()

  const { data: product } = await supabase.from('products').select('*').eq('id', product_id).single()
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })

  const receipt = `order_${Date.now()}`
  // All payments go through platform Razorpay, then routed to creator
  const razorpayOrder = await createOrder(product.price, product.currency, receipt)

  await supabase.from('orders').insert({
    product_id,
    creator_id,
    buyer_name,
    buyer_email,
    buyer_phone: buyer_phone || null,
    amount: product.price,
    currency: product.currency,
    razorpay_order_id: razorpayOrder.id,
    status: 'pending',
  })

  return NextResponse.json({
    orderId: razorpayOrder.id,
    amount: product.price,
    currency: product.currency,
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  })
}
