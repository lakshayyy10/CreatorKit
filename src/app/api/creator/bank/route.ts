import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { createContact, createFundAccount } from '@/lib/razorpay-route'
import { z } from 'zod'

const schema = z.object({
  bank_account_name: z.string().min(2),
  bank_account_number: z.string().min(8),
  bank_ifsc: z.string().length(11),
})

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = schema.safeParse(await req.json())
  if (!body.success) return NextResponse.json({ error: 'Invalid bank details' }, { status: 400 })

  const { bank_account_name, bank_account_number, bank_ifsc } = body.data
  const serviceClient = await createServiceClient()

  const { data: profile } = await serviceClient
    .from('profiles')
    .select('razorpay_contact_id, display_name')
    .eq('id', user.id)
    .single()

  let contactId = profile?.razorpay_contact_id

  // Create Razorpay contact if doesn't exist
  if (!contactId) {
    contactId = await createContact({
      name: profile?.display_name || bank_account_name,
      email: user.email!,
    })
  }

  // Register bank account as fund account
  const fundAccountId = await createFundAccount(contactId, {
    name: bank_account_name,
    account_number: bank_account_number,
    ifsc: bank_ifsc,
  })

  // Save to profile
  await serviceClient.from('profiles').update({
    bank_account_name,
    bank_account_number,
    bank_ifsc,
    razorpay_contact_id: contactId,
    razorpay_fund_account_id: fundAccountId,
    updated_at: new Date().toISOString(),
  }).eq('id', user.id)

  return NextResponse.json({ success: true })
}
