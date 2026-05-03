import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createOrder } from '@/lib/razorpay'

const PRO_PRICE_PAISE = 49900 // ₹499

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const receipt = `sub_${user.id.slice(0, 8)}_${Date.now()}`
  const order = await createOrder(PRO_PRICE_PAISE, 'INR', receipt)

  return NextResponse.json({
    orderId: order.id,
    amount: PRO_PRICE_PAISE,
    currency: 'INR',
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  })
}
