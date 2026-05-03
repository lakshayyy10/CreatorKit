import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { verifyPaymentSignature } from '@/lib/razorpay'
import { transferToCreator } from '@/lib/razorpay-route'
import { sendProductDeliveryEmail } from '@/lib/email'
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
  const supabase = await createServiceClient()

  const { data: order } = await supabase
    .from('orders')
    .select('*, products(*), profiles(*)')
    .eq('razorpay_order_id', razorpay_order_id)
    .single()

  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  // Verify signature using platform keys
  const isValid = verifyPaymentSignature(
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  )

  if (!isValid) {
    await supabase.from('orders').update({ status: 'failed' }).eq('razorpay_order_id', razorpay_order_id)
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 })
  }

  // Mark as paid
  await supabase.from('orders').update({
    razorpay_payment_id,
    razorpay_signature,
    status: 'paid',
  }).eq('razorpay_order_id', razorpay_order_id)

  // Auto-deliver product via email
  try {
    await sendProductDeliveryEmail(order, order.products, order.profiles)
    await supabase.from('orders').update({
      status: 'delivered',
      delivered_at: new Date().toISOString(),
    }).eq('razorpay_order_id', razorpay_order_id)
  } catch (err) {
    console.error('Email delivery failed:', err)
  }

  // Route: transfer full amount to creator's bank account
  const profile = order.profiles as { razorpay_fund_account_id: string | null }
  if (profile?.razorpay_fund_account_id) {
    try {
      const transferId = await transferToCreator(
        profile.razorpay_fund_account_id,
        order.amount,
        order.id
      )
      await supabase.from('orders').update({
        razorpay_transfer_id: transferId,
        transferred_at: new Date().toISOString(),
      }).eq('razorpay_order_id', razorpay_order_id)
    } catch (err) {
      // Log but don't fail — transfer can be retried manually
      console.error('Payout transfer failed:', err)
    }
  }

  return NextResponse.json({ success: true })
}
