import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { verifyPaymentSignature } from '@/lib/razorpay'
import { z } from 'zod'

const schema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
})

export async function POST(req: Request) {
  const body = schema.safeParse(await req.json())
  if (!body.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body.data

  const isValid = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)
  if (!isValid) return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 30)

  const serviceClient = await createServiceClient()
  await serviceClient.from('profiles').update({
    plan: 'pro',
    plan_expires_at: expiresAt.toISOString(),
    updated_at: new Date().toISOString(),
  }).eq('id', user.id)

  return NextResponse.json({ success: true })
}
