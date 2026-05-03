// Razorpay Route API — direct fetch calls (SDK lacks TS types for Route/Payouts)

const RAZORPAY_BASE = 'https://api.razorpay.com/v1'

function authHeader() {
  const creds = `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  return `Basic ${Buffer.from(creds).toString('base64')}`
}

async function rz(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${RAZORPAY_BASE}${path}`, {
    method: 'POST',
    headers: {
      Authorization: authHeader(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.description || `Razorpay error: ${res.status}`)
  return data
}

export async function createContact(creator: {
  name: string
  email: string
  phone?: string
}): Promise<string> {
  const data = await rz('/contacts', {
    name: creator.name,
    email: creator.email,
    contact: creator.phone || '',
    type: 'vendor',
  })
  return data.id
}

export async function createFundAccount(
  contactId: string,
  bank: { name: string; account_number: string; ifsc: string }
): Promise<string> {
  const data = await rz('/fund_accounts', {
    contact_id: contactId,
    account_type: 'bank_account',
    bank_account: {
      name: bank.name,
      ifsc: bank.ifsc,
      account_number: bank.account_number,
    },
  })
  return data.id
}

export async function transferToCreator(
  fundAccountId: string,
  amountPaise: number,
  orderId: string
): Promise<string> {
  const data = await rz('/payouts', {
    account_number: process.env.RAZORPAY_PLATFORM_ACCOUNT_NUMBER!,
    fund_account_id: fundAccountId,
    amount: amountPaise,
    currency: 'INR',
    mode: 'IMPS',
    purpose: 'payout',
    queue_if_low_balance: true,
    reference_id: orderId,
    narration: 'CreatorKit sale payout',
  })
  return data.id
}
